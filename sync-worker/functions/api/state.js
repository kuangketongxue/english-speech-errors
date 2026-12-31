// 错句本（english-speech-errors）进度同步端点：GET 读整份状态 / PUT 写整份状态，存 KV。
// 只允许来自站点源（Origin）的浏览器写入，避免被别的网页顺手改掉进度。
const ALLOWED_ORIGIN = 'https://kuangketongxue.github.io';
const cors = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin',
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method === 'GET') {
    const raw = await env.SYNC_KV.get('state');
    if (!raw) return json({ ok: true, state: null });
    let state = null;
    try { state = JSON.parse(raw); } catch (e) { /* 坏数据当空处理 */ }
    return json({ ok: true, state });
  }
  if (request.method === 'PUT') {
    const origin = request.headers.get('Origin') || '';
    if (origin !== ALLOWED_ORIGIN) return json({ ok: false, error: 'origin not allowed' }, 403);
    const body = await request.text();
    if (body.length > 512 * 1024) return json({ ok: false, error: 'too large' }, 413);
    let data;
    try { data = JSON.parse(body); } catch (e) { return json({ ok: false, error: 'bad json' }, 400); }
    if (!data || typeof data !== 'object' || typeof data.errors !== 'object') {
      return json({ ok: false, error: 'bad shape' }, 400);
    }
    await env.SYNC_KV.put('state', JSON.stringify(data));
    return json({ ok: true });
  }
  return json({ ok: false, error: 'method not allowed' }, 405);
}
