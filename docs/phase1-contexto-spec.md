# Phase 1 第一个可交付 —— Contexto 每日主力页规格

> 目标页面:`/contexto-answer-today`(稳定 URL,每日刷新)
> **一个页吃整簇核心词**(提示在上、答案在下):
> - `contexto hint`(US 27.1K / KD35)← 簇内最大词
> - `contexto hints`(US 5.4K / KD33)
> - `contexto answer today`(US 9.9K / KD31)
> - 及 `contexto hint today` / `today's contexto answer` 等长尾
> 架构:多游戏聚合站,根目录 `/` 是枢纽,本页在子路径。**不再单独做 Hints 页**(避免自我竞争)。
> 本文件只描述**结构、内容、逻辑与数据契约**,不含代码。

---

## 0. 为什么先做这一页

- 它是整个 Contexto 簇的**排名主力页**——提示分层在上、答案在下,**一个强页同时吃 `contexto hint(s)` 和 `contexto answer today`**,不拆成两个互相竞争的薄页(word.tips 等头部站正是这么做的)。
- 跑通它 = 验证了「数据结构 + 页面模板 + 提示分层 + SEO 头」这一整套骨架;
  其余页面(yesterday / 归档 / hub / 首页)都是它的变体,可快速复用。
- 因此**第一个可交付 = 这一页 + 它依赖的数据结构 + 提示分层交互**。

---

## 1. 数据契约(Data Schema)

单期数据文件:`src/data/contexto/{N}.json`(N = 期号)。页面从此文件渲染。

字段设计:

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| `game` | string | 游戏标识 | `"contexto"` |
| `puzzleNumber` | number | 期号 | `1234` |
| `date` | string(ISO) | 该期对应日期(UTC 或游戏区时,需统一) | `"2026-07-16"` |
| `answer` | string | 当日答案(全小写) | `"harbor"` |
| `hints` | object | 分层提示(见下) | — |
| `stats` | object(可选) | 额外信息:词性/字母数/难度感受 | `{ "letters": 6, "partOfSpeech": "noun" }` |
| `relatedWords` | string[](可选) | 语义接近词(Contexto 特性,可做额外内容/长尾) | `["port","dock","bay"]` |
| `updatedAt` | string(ISO datetime) | 生成时间 → dateModified 用 | `"2026-07-16T07:05:00Z"` |

`hints` 子结构(对应提示分层的三级):
| 字段 | 说明 |
|---|---|
| `theme` | 第 1 级:主题/语境线索(不泄底) |
| `letters` | 第 2 级:字母数 |
| `firstLetter` | 第 2 级:首字母 |
| `nudge` | 第 2 级补充:更近一步的软提示(可选) |

> **一致性约定:** `date` 与期号 `puzzleNumber` 一一对应;today 指针文件 `src/data/contexto/_today.json` 记录 `{ "current": 1234 }`,页面据此决定"今天是哪一期"。

---

## 2. 页面结构(从上到下)

### 区块 A — 页头 / H1
- **H1(必须含日期+期号,强新鲜度信号):**
  `Today's Contexto Answer — #{N} ({长日期})`
  例:`Today's Contexto Answer — #1234 (Thursday, July 16, 2026)`
- 副标题一句话:说明本页每日更新、含提示与答案。
- 可视化"更新时间"小标:`Updated {updatedAt}`。

### 区块 B — 快速导航条(锚点)
- `Jump to: Hints · Answer · Yesterday · Archive`
- 让求答案的人一键直达,同时保留提示区曝光。

### 区块 C — 提示分层区(Hint Ladder)⭐核心交互
渐进揭示,默认全部折叠,答案不外露:
1. **Hint 1 — Theme**:点击展开显示 `hints.theme`
2. **Hint 2 — Length & First Letter**:展开显示 `hints.letters` + `hints.firstLetter`(+ 可选 `nudge`)
3. **Reveal Answer**:显著按钮「Click to reveal today's answer」→ 展开区块 D

> 交互目标:让用户逐层点击 = **增加停留时间与滚动深度**(利于广告曝光 + 排名信号)。
> 详细交互逻辑见第 4 节。

### 区块 D — 今日答案
- 明确展示 `answer`(大字、可一键复制)。
- 附 `stats`(字母数/词性)与(可选)`relatedWords` 语义接近词列表。
- 用一句话解释答案与线索的关联(增强内容价值,利于 AdSense 与长尾)。

### 区块 E — 玩法/背景说明(SEO 内容)
- 简短说明 Contexto 是什么、怎么玩、答案何时刷新。
- 满足 AdSense「内容有价值」要求,并命中 how-to 类长尾。
- **注意:** 每日答案会变,但这段说明相对固定,做成模板文案。

### 区块 F — 内链模块
- **Yesterday's answer** → `/contexto-yesterday`
- **All hints (no spoiler)** → `/contexto-hints-today`
- **Browse archive** → 最近 N 期归档列表(链到 `/contexto/{N}`)
- **Other games'(占位,Phase 4 启用)**

### 区块 G — 页脚
- 站点导航、About/Privacy/Contact、版权、Cloudflare Web Analytics。

### 广告位(AdSense,过审后启用,先占位)
- 建议位:H1 下方(区块 A/B 之间)、答案区下方(D/E 之间)、内链上方。**不遮挡内容、不误点。**

---

## 3. SEO 规格(本页必须)

| 项 | 规格 |
|---|---|
| `<title>` | `Contexto Hints Today & Answer — #{N} ({日期})`(**Hints 前置**,命中最大词) |
| `meta description` | 一句话覆盖 "today's Contexto hints and answer",~150 字符 |
| 关键词覆盖 | H1/intro/小标题需自然出现 `contexto hints today`、`contexto answer today`、`contexto hint`(整簇同页) |
| URL | 稳定 `/contexto-answer-today`(**不随日期变**,累积权重) |
| canonical | 指向自身 `/contexto-answer-today` |
| H1 | 见区块 A,**含期号+日期** |
| 结构化数据 | `Article` 或 `FAQPage`,含 `dateModified = updatedAt`、`headline` |
| 新鲜度 | 每日构建更新 `dateModified` 与 H1 日期 |
| 内链 | 指向 yesterday / hints / 归档(见区块 F) |
| 图片 | 若有,压缩 + `alt` + 懒加载 |
| hreflang | 预留(Phase 4 多语言时声明) |

> **重复内容处理:** today 页与"当期归档页 `/contexto/{N}`"内容高度重叠。约定:
> - today 页 canonical 指向自身(它是主排名页);
> - 归档页 canonical 指向自身(吃 `contexto #{N}` 长尾);
> - 两者文案略作差异化(归档页标题用期号为主,today 页用 "today" 为主),降低完全重复。

---

## 4. 提示分层交互逻辑(文字描述,非代码)

**状态机(每个提示项独立):** `collapsed`(默认) ↔ `expanded`。

1. 页面加载:三个提示项与答案区**全部 collapsed**;答案**不出现在初始可视区**(但需存在于 HTML 中以便爬虫抓取——用 CSS 折叠而非不渲染)。
2. 用户点击「Hint 1 — Theme」→ 展开显示主题线索;可再次点击收起。
3. 点击「Hint 2」→ 展开字母数 + 首字母。
4. 点击「Reveal Answer」→ 展开区块 D 答案;按钮文案切换为「Hide answer」。
5. **复制按钮**:点击复制 `answer` 到剪贴板,给出"Copied"反馈。
6. **无障碍:** 折叠用可聚焦按钮 + `aria-expanded`;键盘可操作。
7. **SEO 关键约定:** 答案与提示文本**始终在 HTML 源码中**(仅视觉折叠),确保 Googlebot 能读到 → 命中关键词;不要用 JS 动态 fetch 答案(那样爬虫可能读不到,损失新鲜度关键词)。

---

## 5. 本可交付的完成定义 (Definition of Done)

- [ ] `data/contexto/{N}.json` schema 定稿,并手工填入至少 1 期真实数据
- [ ] `_today.json` 指针机制可用
- [ ] `/contexto-answer-today` 页面按区块 A~G 渲染完整
- [ ] 提示分层交互按第 4 节逻辑工作(折叠/展开/复制/无障碍)
- [ ] 答案与提示文本存在于 HTML 源码(爬虫可见)
- [ ] SEO 头(title/description/canonical/H1/结构化数据)按第 3 节就位
- [ ] 广告位以占位形式预留(暂不加载真实广告)
- [ ] 本地构建通过 + 手动部署到 Cloudflare Pages 预览验证
- [ ] 移动端布局正常、LCP < 2s

---

## 6. 交付后紧接的下一步
1. 用同一数据结构与模板,派生 `hints`、`yesterday`、归档、hub、首页(Phase 1 剩余项)。
2. 进入 Phase 2:把"手动填数据"替换为 GitHub Action 每日自动化。
