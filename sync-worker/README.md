# sync-worker · 错句本进度同步端点

线上页面 `assets/js/sync.js` 的自动同步后端：Cloudflare Pages Function + KV。

- 线上地址：<https://english-speech-sync.pages.dev/api/state>
- `GET` 读整份进度，`PUT` 写整份进度；只接受 `Origin: https://kuangketongxue.github.io` 的写入
- 数据存在 KV 的一个键 `state`：`{"updated":"YYYY-MM-DD","errors":{<错句id>:{stage,due,right,wrong,at}}}`

## 自己部署一套

```bash
# 1) 建 KV，把 id 填进 wrangler.toml 的 SYNC_KV
# 2) 建 Pages 项目并部署（在 sync-worker 目录）
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... \
  wrangler pages deploy public --project-name=<你的项目名> --branch=main
```

然后把 `assets/js/sync.js` 的 `SYNC_URL` 和 `functions/api/state.js` 里的 `ALLOWED_ORIGIN` 改成你自己的。
不需要这套东西：删掉 `assets/js/sync.js` 和页面里的 `<script src="assets/js/sync.js">` 就是纯本地版。
