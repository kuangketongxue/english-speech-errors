# English Speech Errors · 英文口述错句本

每天用英文讲一段话，再对照中文原意找出自己翻错的地方，记下来按间隔复习。
这个仓库就是这份错句本的**原始数据 + 在线复习页**，开源出来给同样在练英文口述的人参考。

- 在线复习页：<https://kuangketongxue.github.io/english-speech-errors/>
- 原始数据：`data/errors.json`（188 条错句 / 409 个未掌握的词，2026-11-29 起持续更新）
- 表格版：`exports/errors.csv`（Excel / 飞书 / Notion 直接导入）

> 中文说明在下面，English summary at the bottom.

## 这是什么

练习方式是「把自己想说的中文，用英文说出来」，不是翻译练习。口述完对照中文原意，逐句找三类问题：

| 类别 | 判据 |
|---|---|
| 单词没掌握好 | 脑子里想的是中文意思 X，嘴上报出来的是意思不搭的英文词 |
| 语法错误 | 词选对了，但时态、人称、单复数、冠词、语序不合语法 |
| 用词 / 拼写错误 | 方向对，形式或固定搭配不对 |

每条记录都保留「我当时的原话」，因为错的原话本身就是证据——只留下改对的版本，下次还是不知道怎么错的。

## 数据结构

`data/errors.json`

```json
{
  "version": 1,
  "items": [
    {
      "id": "2026-12-13-04",
      "date": "2026-12-13",
      "zh": "我遇到的一切逆境、感受到的一切委屈，都是因为我尚在成本线之下。",
      "wrong": "The nations relation will began to down, and all the expenses...",
      "correct": "All the adversity I meet, all the grievances I feel ... are because I am still below the cost line.",
      "points": ["【单词没掌握好】「委屈」说成 expense（花销）→ grievance"],
      "tags": ["单词没掌握好", "语法"],
      "words": [
        { "zh": "委屈", "wrong": "expense", "correct": "grievance", "note": "expense 是钱上的开销" }
      ]
    }
  ]
}
```

| 字段 | 含义 |
|---|---|
| `id` | `<日期>-<当日序号>` |
| `date` | 练习日期 |
| `zh` | 中文原意（判断标准） |
| `wrong` | 我当时的英文（保留原样，含语音转写失真） |
| `correct` | 更正后的英文 |
| `points` | 错在哪，逐条说明 |
| `tags` | 错误类别 |
| `words` | 未掌握的词：想说的意思 / 用错的 / 该用的 / 说明 |

`data/user-state.json` 是早期留下的进度快照（页面仍会读取并并入）。现在的进度自动同步到作者搭的 Cloudflare 同步端点（见下方「进度同步」），**你要用的话删掉这个文件和 `assets/js/sync.js` 引用就行**，页面会自动当成全新开始。

## 怎么用

1. **直接看**：打开在线复习页，点中文自己想英文，再点开对答案。
2. **取数据做自己的卡片**：`curl` 上面那个 JSON，按 `words` 字段转成 Anki / 墨墨 / 自定义卡片。
3. **拿来对照**：如果你也在练口述，可以 fork 一份，把 `items` 清空，用同样的结构记自己的。
4. **CSV**：`exports/errors.csv` 一条一行，含 `points` 与 `words` 两个长文本列。
5. **进度同步（自动，不用管）**：每次打开页面自动拉取云端进度合并，每次复习完 2.5 秒自动写回，不用登录、不用填令牌；断网时先存本机，下次打开自动补传。存储用的是作者搭的 Cloudflare 同步端点（`https://english-speech-sync.pages.dev/api/state`，KV 存一份 JSON）。fork 自己用：把 `assets/js/sync.js` 的 `SYNC_URL` 换成你的端点，或删掉这个文件与对应 `<script>` 即纯本地。页面上的「立即同步」按钮只在你想手动催一次时用。

## 目录

```
index.html            在线复习页（看中文→自己说→点开答案，按 1/3/7/16/35/60 天间隔）
assets/js/lib.js      存储 / 评分 / 抽屉等公共层
assets/js/sync.js     复习进度自动同步（Cloudflare 同步端点，无需令牌）
sync-worker/          同步端点源码（Cloudflare Pages Function + KV，页面自动同步用）
data/errors.json      错句本原始数据（本仓库的核心）
data/user-state.json  我的复习进度（可删）
exports/errors.csv    表格版
```

## 许可

MIT。数据随便用、改、再分发，注明来源就行。

## 贡献

- **欢迎**：指出某句「correct」还不够地道（尤其搭配、语感），或某条 `points` 解释错了。开 Issue 或 PR，附中文原意与你认为更好的英文。
- **请不要改** `wrong` 字段——那是当时的真实产出，改了就失去诊断价值。
- 一次 PR 只改一条，方便对照。

---

## English summary

A public corpus of my daily spoken-English errors: each entry keeps the Chinese original I meant, the English I actually said, the corrected version, and the specific words I failed to recall. 188 entries, updated daily-ish since 2026-11-29.

The point of publishing it: the *pattern* is more useful than any single correction. Most of my errors are abstract Chinese nouns (growth, grievance, adversity) that I simply skip when I don't have the English word — not grammar failures.

Schema in `data/errors.json` (`zh` / `wrong` / `correct` / `points` / `tags` / `words`), flat CSV in `exports/errors.csv`, viewer at the Pages link above. MIT licensed — take it, remix it, build Anki decks from it.
