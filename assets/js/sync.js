/* ═══════════════════════════════════════════════════════════
   错句本进度同步：浏览器 ⇄ 站点自建的同步端点（Cloudflare Pages Function + KV）
   · 不需要令牌、不需要手动点：每次打开页面自动拉取并合并，每次复习后 2.5 秒自动写回
   · 合并规则：同一条记录比复习时间 at；都没 at（旧数据）则比阶数 stage、再比复习次数
   · 空壳记录（stage/right/wrong 全 0）不参与合并，避免把真实进度覆盖成 0
   · 断网时只留本机，下次打开自动补传
   · fork 使用者：把 SYNC_URL 改成自己的端点，或删掉本文件与 <script> 即纯本地
   ═══════════════════════════════════════════════════════════ */
window.CR = window.CR || {};
CR.sync = (function () {
  'use strict';

  var SYNC_URL = 'https://english-speech-sync.pages.dev/api/state';
  var K = 'cr.errors.v1';
  var busy = false;

  function real(r) {
    return !!r && ((Number(r.stage) || 0) > 0 || (Number(r.right) || 0) > 0 || (Number(r.wrong) || 0) > 0);
  }
  function stronger(a, b) {
    var aa = Number(a && a.at) || 0, bb = Number(b && b.at) || 0;
    if (aa !== bb) return aa > bb;
    var as = Number(a && a.stage) || 0, bs = Number(b && b.stage) || 0;
    if (as !== bs) return as > bs;
    return (Number(a && a.right) || 0) + (Number(a && a.wrong) || 0) >=
           (Number(b && b.right) || 0) + (Number(b && b.wrong) || 0);
  }
  function readLocal() {
    try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeLocal(o) {
    try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
  }

  /* 把 remote 并进 local（原地改），返回是否有变化 */
  function mergeInto(local, remoteErrors) {
    var changed = false;
    if (remoteErrors && typeof remoteErrors === 'object') {
      Object.keys(remoteErrors).forEach(function (id) {
        var r = remoteErrors[id], l = local[id];
        if (!real(r)) return;
        if (!real(l) || stronger(r, l)) { local[id] = r; changed = true; }
      });
    }
    return changed;
  }

  function pull() {
    return fetch(SYNC_URL, { method: 'GET', cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      return (j && j.ok && j.state && j.state.errors) || {};
    });
  }

  function put(errors) {
    return fetch(SYNC_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updated: new Date().toISOString().slice(0, 10), errors: errors }),
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || 'sync failed');
      return true;
    });
  }

  /* 拉 → 并进本机 → 写回完整本机。永不 reject，失败返回 {ok:false,error} */
  function sync() {
    if (busy) return Promise.resolve({ ok: false, error: '正在同步中' });
    busy = true;
    var local = readLocal();
    return pull().then(function (remote) {
      var changed = mergeInto(local, remote);
      if (changed) writeLocal(local);
      return put(local).then(function () {
        busy = false;
        return { ok: true, changed: changed };
      });
    }).catch(function (e) {
      busy = false;
      return { ok: false, error: (e && e.message) || String(e) };
    });
  }

  return { SYNC_URL: SYNC_URL, sync: sync, mergeInto: mergeInto, real: real, stronger: stronger };
})();
