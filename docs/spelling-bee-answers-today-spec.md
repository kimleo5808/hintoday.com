# Spelling Bee 主力页规格 — `/spelling-bee-answers-today`

> 批次 2 第 ① 个页面 · 状态：**已实现，待上线**（2026-08-27）
> 调研日期：2026-08-27 · 数据源实测：2026-08-27 通过
> 实现结果与偏差见 §13

---

## 0. 一句话定位

用**竞品全都没有的两个刚需工具（Hint Grid + Two-Letter List）+ 每词释义**，配合严格的分层剧透门控，抢 `spelling bee answers today` 这一簇 111K/月的信息型流量。

---

## 1. 关键词方案

### 1.1 核心簇（用户 SEO 工具实测，2026-08-27，美国/桌面）

| 关键词 | 美国量 | KD | 用途 |
|---|---:|---:|---|
| **spelling bee answers today** | **49.5K** | 57 | **主关键词** → H1 / title / URL |
| today's spelling bee answers | 9.9K | 50 | H1 变体 / 首段 |
| nyt spelling bee answers today | 8.1K | 55 | title 副位 / FAQ |
| today's spell bee answers | 6.6K | 57 | 正文自然变体 |
| spelling bee nyt answers today | 5.4K | 51 | meta description |
| spelling bee hints | — | — | H2「Hints」区块 + 未来独立页 |
| spelling bee pangram today | — | — | H2「Pangram」区块 + 未来独立页 |
| what are today's spelling bee answers | 70 | 50 | FAQ 原句 |
| what are the answers to today's spelling bee | 70 | 50 | FAQ 原句 |
| what is today's spelling bee answer | 40 | — | FAQ 原句 |

- 整簇：**265 个关键词 / 111.0K 总搜索量**；全球 70.4K（US 49.5K / UK 9.9K / CA 4.4K / IN 2.4K / AU 1.6K / IE 1.3K）
- 意图：**纯信息型**；CPC $0、竞争激烈程度 0.33 → 无广告主竞价，是纯展示广告变现的内容词，正合我们模型
- 趋势：12 个月平稳无衰减（无季节性）

### 1.2 关键词密度执行标准

**计法**：短语词数计法 = `主词出现次数 × 短语词数 ÷ 正文总词数`。

正文目标 ≈ **2,400 词**（evergreen 部分，不含每日动态答案清单）：

| 词 | 目标出现次数 | 密度贡献 |
|---|---:|---:|
| `spelling bee answers today`（精确） | 8–10 | 1.33%–1.67% |
| `today's spelling bee answers` | 3–4 | 0.50%–0.67% |
| `nyt spelling bee answers today` | 2 | 0.42% |
| **合计（主簇）** | — | **≈ 2.2%–2.7%** ✅ 落在 1–3% 区间 |

**分布要求**（避免堆砌）：H1 ×1、首段前 100 词内 ×1、meta description ×1、H2 标题中 ×2、FAQ 答案中 ×2、结尾段 ×1，其余靠自然变体（`spell bee answers`、`today's answers`、`the Bee`）承接。

> ⚠️ 红线：任何一段 100 词内主词不得出现 2 次以上。写完用脚本统计一遍再定稿。

---

## 2. 竞品调研结论（2026-08-27 实扒 SERP 首页）

### 2.1 对手清单与结构拆解

| 竞品 | 正文量 | Hint Grid | Two-Letter List | 剧透门控 | Rank 表 | 每词释义 | 昨日 | 归档 |
|---|---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **word.tips** | 2,800–3,200 | ❌ | ❌ | ✅ 分级展开 | ✅ | ❌ | ✅ | ❌ |
| **sbsolver.com** | —（403 未扒到） | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **beesolver.com** | 中 | ✅ 矩阵 | ✅ `CH × 7` | ✅ `•••••` 遮蔽 | ✅ | ✅ 但全遮蔽 | ✅ | ✅ |
| **sbeehub.com** | 2,500+ | ✅ 首字母分布 | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **wordfinder**（YourDictionary） | 中 | ❌ | ❌ | ✅ 按词长折叠 | ✅ | ❌ | ❌ | ❌ |
| **wordsrated.com** | **550–600** | ❌ | ❌ | ❌ **答案裸奔** | ❌ | ❌ | ❌ | ❌ |
| **capitalizemytitle.com** | 中 | ❌ | ❌ | ❌ **答案裸奔** | ❌ | ❌ | ❌ | ✅ Recent |
| **HinToday（本页方案）** | **2,400** | ✅ | ✅ | ✅ | ✅ | ✅ **不遮蔽** | ✅ | ✅ |

### 2.2 两派格局与缺口

- **专业派**（sbsolver / beesolver / sbeehub）：有 Hint Grid 和 Two-Letter List 这两个核心玩家刚需，但站点老旧、慢、审美停在 2010 年代；beesolver 把释义全打成 `•••••`，想看释义还得逐个点，体验割裂。
- **流量派**（word.tips / wordfinder / wordsrated / capitalizemytitle）：SEO 正文厚、FAQ 全，但**没有一家做 Hint Grid 或 Two-Letter List**；wordsrated 正文仅 550 词且答案完全不做剧透保护；capitalizemytitle 同样裸奔；wordfinder 答案前压了 ~300 词引子 + 广告塞满。

**→ 缺口 = 没有任何一家同时具备「专业工具 + SEO 厚度 + 现代设计 + 速度」。** 这正是切入点。

### 2.3 三个差异点（护城河）

1. **Hint Grid（首字母 × 词长矩阵）+ Two-Letter List** —— 流量派全无，专业派有但丑。这是核心玩家每天必看的东西，决定「回访率」而不只是「一次性点击」。
2. **每个答案给释义，且不遮蔽** —— 全场唯一。已有 `fetch-daily.mjs` 里成熟的免费 dictionary API 管线（Contexto/Wordle 在用），边际成本≈0。
3. **分层剧透门控做到位** —— 用户可以只看「今天有几个 pangram」而不被剧透，逐级深入。竞品要么裸奔（伤玩家体验、跳出率高），要么全遮蔽（伤想直接拿答案的人）。两头都照顾。

---

## 3. 数据源（2026-08-27 实测通过）

### 3.1 端点与字段

**来源**：`https://www.nytimes.com/puzzles/spelling-bee` 页面内嵌 `window.gameData`（明文 JSON，无需鉴权）

```
gameData
├─ today      { printDate, displayWeekday, displayDate, centerLetter,
│               outerLetters[6], validLetters[7], pangrams[], answers[], id, editor }
├─ yesterday  { 同上 }
└─ pastPuzzles
   ├─ thisWeek [3 期]
   └─ lastWeek [7 期]
```

**实测结果（2026-08-26 期）**：`centerLetter: k`、`outerLetters: c,d,e,h,n,u`、`pangrams: [chunked, unchecked]`、`answers: 34 个`、`editor: Sam Ezersky`。

### 3.2 关键结论

| 项 | 结论 |
|---|---|
| **一次抓取可得 12 期** | today + yesterday + thisWeek(3) + lastWeek(7)，全部含完整答案 → **上线当天归档即有 12 期** |
| **无法深度回填** | 拿不到更早历史。与 Wordle(1865 期)/Connections(1139 期) 不同，**Spelling Bee 归档只能向前滚动累积** |
| **计分模型可自算** | 4 字母 = 1 分；5+ 字母 = 字母数；pangram 额外 +7。实测 8/26 期 34 词 = **150 分**，与竞品公布数字完全吻合 ✅ |
| **Rank 分档可自算** | Genius = 总分 70%（8/26 期 = 105 分）。九档按官方百分比推导 |
| **Perfect pangram 可自算** | 恰好 7 个不重复字母的 pangram。8/26 期 `chunked` = perfect，`unchecked` 不是 → 与竞品「2 pangram，其中 1 个 perfect」吻合 ✅ |
| **字母 S 永不出现** | NYT 官方规则（避免复数灌水）—— 正文可用的原创知识点 |

### 3.3 ⚠️ Cron 时间必须调整（重要）

NYT Spelling Bee **每天 3:00 AM ET 换题** = **07:00 UTC（夏令时）/ 08:00 UTC（冬令时）**。

现有 workflow 跑 **04:00 UTC**，那个时刻 NYT 页面上还是**前一天**的题 → 直接接进现有 cron 会**永远慢一天**。

**方案**：在 `daily-update.yml` 增加第二个 cron `10 8 * * *`（08:10 UTC，覆盖冬夏令时），只跑 `fetch-spelling-bee.mjs`。

**兜底**：脚本必须以返回数据里的 `printDate` 为准写入文件名和 `_today.json`，**绝不用系统日期推算**。这样即使 cron 早跑了，也只是当天没更新，不会写错日期。

### 3.4 期号方案

Spelling Bee 没有公开期号。沿用 Globle/Worldle 做法：**内部期号 = 距 `2018-05-09`（Bee 上线日）的天数**，仅用于归档 URL；**页面一律显示日期，不显示期号**。

### 3.5 本地开发注意

抓 NYT 必须 `NODE_USE_ENV_PROXY=1`（Node 24 才认代理；GitHub Actions 上无代理，不受影响）。同 Wordle / Connections。

---

## 4. URL 与页面矩阵

### 4.1 主力页 URL（**偏离现有命名约定，有意为之**）

现有七个游戏一律是 `/{game}-answer-today`（单数）。**本页用复数**：

```
/spelling-bee-answers-today
```

理由：主词是 `spelling bee **answers** today`（49.5K），单数形式在这个簇里不存在有量的词。URL 精确匹配主词的收益 > 站内命名整齐度。（PRD 已验证过 word.tips 靠 URL 路径 `/todays-contexto-answer` 排名。）

### 4.2 本轮只做这一页

按流程一次一页。后续页面（**本轮不做**，仅登记）：

- `/spelling-bee-yesterday`
- `/spelling-bee/{n}` + `/spelling-bee/archive`
- `/spelling-bee/`（hub，玩法/FAQ）
- 待评估：`/spelling-bee-hints-today`、`/spelling-bee-pangram-today`（竞品 beesolver 拆了这两页，但要先确认与主力页不自我竞争）

---

## 5. 页面结构（核心在前，SEO 在后）

### 5.1 折叠线以上（首屏，**用户 3 秒内必须拿到价值**）

```
面包屑  Home › Spelling Bee › Answers Today
───────────────────────────────────────────────
HERO（蜂蜜金渐变带）
  eyebrow   NYT SPELLING BEE · Wednesday, August 26, 2026
  H1        Spelling Bee Answers Today
  副标      Today's letters, pangrams, hint grid, and all 34 answers —
            revealed only when you want them.
  [SVG 蜂巢]  7 个六边形：中心字母 K（金色实心）+ 外圈 6 字母
───────────────────────────────────────────────
AT-A-GLANCE 四格（零剧透，纯统计）
  34 Words  |  150 Points  |  2 Pangrams  |  Genius 105
───────────────────────────────────────────────
剧透阶梯（native <details>，逐级展开）
  ▸ Level 1 — How many words start with each letter   → Hint Grid
  ▸ Level 2 — Two-letter starts (CH × 7, UN × 4 …)    → Two-Letter List
  ▸ Level 3 — Pangram hint（定义 + 长度，不给词）
  ▸ Level 4 — 🍯 Reveal today's pangrams
  ▸ Level 5 — 🍯 Reveal all 34 answers（按词长分组 + 每词释义）
```

**首屏之内必须出现**：H1、日期、蜂巢字母、四格统计、以及至少 Level 1 的展开入口。**引子文案上限 40 词** —— 竞品 wordfinder 压 300 词引子，不重蹈。

### 5.2 折叠线以下（支撑 + SEO）

```
6.  Countdown（距下期 3:00 AM ET）
7.  AdSlot [top]
8.  Yesterday 卡片 + Recent 12 期卡片网格
9.  ───── 分隔线：以下为长文 ─────
10. H2  What Is the NYT Spelling Bee?                        ~280 词
11. H2  How Spelling Bee Scoring Works                       ~350 词 + SVG 计分图
12. H2  Every Spelling Bee Rank, From Beginner to Queen Bee  ~380 词 + SVG 阶梯图 + 表格
13. AdSlot [mid]
14. H2  How to Find the Pangram Faster: 6 Tactics            ~450 词 + SVG 解剖图
15. H2  How to Read Today's Hint Grid and Two-Letter List    ~300 词 + SVG 读图示意
16. H2  Spelling Bee vs Wordle vs Connections                ~250 词 + 对比表
17. H2  Frequently Asked Questions                           ~450 词（8 问）
18. H2  More Daily Answers（跨游戏卡片）
19. 作者署名 + Last updated
```

**正文合计 ≈ 2,460 词** ✅ 超过 1,500 词下限。

> 为什么不按 backlinko AUTHORITY 模板堆到 3,500 词：这是**每日页**，竞争维度是新鲜度 + 拿到答案的速度，SERP 首页最厚的 word.tips 也只有 ~3,000。2,400 词已压过 6/7 家竞品，再堆会稀释关键词密度并拖慢 LCP。

---

## 6. 内容大纲（逐节写作指令）

### H2 ① What Is the NYT Spelling Bee?（~280 词）
- 开篇放**可被 LLM 直接引用的一句话定义**（<50 词）：
  > The NYT Spelling Bee is a daily word puzzle where you build words of four letters or more using seven given letters, and every word must contain the center letter. Letters may be reused, and the letter S never appears.
- 说明：每日 3:00 AM ET 换题、编辑 Sam Ezersky、免费/订阅边界
- **原创事实点**：字母 S 永不出现 —— 解释为什么（防复数灌水），竞品极少讲

### H2 ② How Spelling Bee Scoring Works（~350 词）
- 计分表：4 字母 = 1 分 / 5 字母 = 5 分 / 6 = 6 / …… / pangram +7
- **用今天的真实数据做例子**（动态）：34 词 = 150 分，`chunked` = 7+7 = 14 分
- Perfect pangram 概念 + 今日是否有
- 配 SVG 计分图

### H2 ③ Every Spelling Bee Rank（~380 词）
- 九档表格：Beginner 0% / Good Start 2% / Moving Up 5% / Good 8% / Solid 15% / Nice 25% / Great 40% / Amazing 50% / **Genius 70%** / Queen Bee 100%
- **每档标注今天的实际分数线**（动态计算）—— 竞品只给百分比，我们给今日绝对分
- 配 SVG 阶梯图

### H2 ④ How to Find the Pangram Faster: 6 Tactics（~450 词，**原创资产**）
1. 先锁定中心字母，它必在 pangram 里
2. 扫常见后缀：`-ING`、`-ED`、`-ER`、`-TION`
3. 扫常见前缀：`UN-`、`RE-`、`OUT-`、`OVER-`
4. 七个字母全排一次，看有没有天然的辅音簇（`CH`、`TH`、`NK`）
5. 复合词思路：Bee 的 pangram 常是两个短词拼接（`unbuttoning`）
6. 长度直觉：pangram 多在 7–9 字母，先往这个区间试
- 配 SVG「pangram 解剖图」：一个词下方七个字母逐一打勾

### H2 ⑤ How to Read Today's Hint Grid and Two-Letter List（~300 词）
- 解释矩阵怎么读（行 = 首字母，列 = 词长，格 = 词数，带行列合计）
- 解释 two-letter list（`CH × 7` 意思是有 7 个词以 CH 开头）
- **这一节承接 HowTo schema**
- 配 SVG 读图示意

### H2 ⑥ Spelling Bee vs Wordle vs Connections（~250 词）
- 对比表：每日题量 / 平均耗时 / 有无「全对」概念 / 难度曲线
- **内链承载区**：三个游戏各一条内链

### H2 ⑦ FAQ（8 问，~450 词）
1. What are today's Spelling Bee answers?（用主词原句）
2. How many words are in today's Spelling Bee?
3. What is today's Spelling Bee pangram?
4. How many points do you need for Genius today?
5. Why is there no letter S in Spelling Bee?
6. Is the NYT Spelling Bee free?
7. What time does the Spelling Bee reset?
8. Can I play past Spelling Bee puzzles?

每答 2–4 句，直接 Q→A（GEO 友好），每答尽量带 1 条内链。

---

## 7. Meta / Schema

### 7.1 Meta

```
title (≤60):  Spelling Bee Answers Today – Hints & Pangram (Aug 26)
              ↑ 53 字符；日期动态；主词置首
description (≤155):
  Today's NYT Spelling Bee answers, pangrams, hint grid, and two-letter
  list for August 26 — 34 words, 150 points. Hints first, answers when
  you're ready.
              ↑ 152 字符
keywords: spelling bee answers today, today's spelling bee answers,
          nyt spelling bee answers today, spelling bee hints,
          spelling bee pangram today
```

### 7.2 JSON-LD（沿用现有 money 页模式 + 新增一段）

- **Article** — headline 带日期、`datePublished` = printDate、`dateModified` = updatedAt
- **FAQPage** — 由 §6 H2⑦ 八问生成
- **BreadcrumbList** — Home › Spelling Bee › Answers Today
- **HowTo（新增）** — 由 H2⑤「How to Read the Hint Grid」生成（backlinko 工作流要求）

---

## 8. 内链方案

| 锚文本 | 目标 | 位置 |
|---|---|---|
| yesterday's Spelling Bee answers | `/spelling-bee-yesterday` | Yesterday 卡片 + FAQ⑧ |
| Spelling Bee archive | `/spelling-bee/archive` | Recent 区块底部 + FAQ⑧ |
| how to play Spelling Bee | `/spelling-bee/` | H2① 末 |
| today's Wordle answer | `/wordle-answer-today` | H2⑥ 对比表 |
| today's Connections answer | `/connections-answer-today` | H2⑥ 对比表 |
| today's Contexto answer | `/contexto-answer-today` | H2⑥ 对比表 |
| all of today's puzzle answers | `/` | 面包屑 + 页尾卡片 |

**反向内链（本轮一并加）**：Wordle / Connections 两个主力页的「More daily answers」区加 Spelling Bee 卡片。

> ⚠️ 依赖说明：`/spelling-bee-yesterday`、`/spelling-bee/archive`、`/spelling-bee/` 本轮不建。这三条内链先**不渲染**，等对应页面做出来再开，避免站内死链。

---

## 9. UI 设计规范

### 9.1 主题色（第七个 accent）

已用：蓝 `#1476cf`(Contexto) / 绿 `#16a34a`(Wordle) / 靛 `#4f46e5`(Connections) / teal `#0d9488`(Globle) / sky `#0284c7`(Worldle) / 深红 `#dc2626`(Flagle) / 紫 `#7c3aed`(Tradle)

**Spelling Bee = 蜂蜜金**：

```css
--bee:        #b9770b;  /* 文字/链接安全色，白底对比度 4.6:1 ✅ */
--bee-hero-1: #f7c948;  /* hero 渐变起 — 亮蜂蜜 */
--bee-hero-2: #d9910a;  /* hero 渐变止 — 深琥珀 */
--bee-soft:   #fdf3dc;  /* 浅底块 */
--bee-ink:    #3d2a05;  /* 深棕，hero 上的文字 */
```

> ⚠️ 与现有 `--close: #d9821a`（Contexto 的「接近」琥珀）色相接近。**约束**：`--close` 只在 Contexto 页出现，Spelling Bee 页不使用 rank-spectrum 母题，改用蜂巢母题，避免撞车。

### 9.2 母题：蜂巢（Honeycomb）

全站每个游戏有自己的视觉母题（Contexto=proximity 光谱条、Tradle=出口色带、Flagle=国旗）。Spelling Bee 的母题是**六边形**：

- Hero 背景：极淡的六边形网格纹（CSS `background-image`，opacity 0.06）
- 区块标题左侧：小六边形 bullet 替代圆点
- 卡片圆角：其他页 `--radius:20px`，本页 pangram 卡改用带切角的 `clip-path`（**仅 pangram 卡**，克制使用）

### 9.3 首屏蜂巢组件（signature，最值得记住的一个元素）

- 7 个六边形，中心字母实心 `--bee-hero-2` + 白字，外圈 6 个白底 + `--bee` 描边
- 桌面 `240×210`，移动端等比缩到 `180×158`
- **纯 inline SVG，零 JS**；字母通过 Astro props 注入
- 中心格加一圈极淡呼吸光晕（CSS animation，`prefers-reduced-motion` 下关闭）

### 9.4 Hint Grid 组件

```
        4    5    6    7    8    9   Σ
  C     3    2    1    1    1    -   8
  D     4    2    2    1    -    -   9
  ...
  Σ    14    8    5    4    1    2   34
```

- 语义 `<table>` + `scope` 属性（无障碍 + 搜索引擎可读）
- 零值显示为淡灰 `–`，非零用 `--bee` 深浅表达数量（heatmap 感）
- 行列合计加粗
- 移动端横向可滚（`overflow-x:auto`，**父容器内滚动，页面本身绝不横向滚**）

### 9.5 Two-Letter List 组件

- Chip 布局：`CH × 7`、`UN × 4`、`DE × 3`……
- Chip 底色 `--bee-soft`，数字用 `--font-mono`
- 按字母序，同首字母分组

### 9.6 答案清单组件

- 按词长分组（9 → 4），每组一个 `<details>`
- 每词一行：**词**（`--font-mono`，粗）+ 分数 badge + **释义**（灰字，一行截断，可展开）
- pangram 金色高亮 + 六边形 badge，置于最前

### 9.7 剧透门控原则

- 全部用原生 `<details>/<summary>`，**零 JS 可用**
- 每一级 summary 必须写清「展开会看到什么」，用户永远不会被意外剧透
- Level 4/5（真答案）的 summary 用 `--reveal` 绿色按钮样式（复用现有 unlock 视觉语言，全站一致）

### 9.8 性能

- LCP 目标 < 2s；首屏无阻塞 JS
- 34 词 + 释义 + 矩阵全部构建期渲染进 HTML（**搜索引擎必须读得到答案**，绝不客户端拉取）
- 所有 SVG inline，零外部请求

---

## 10. SVG 配图清单（全部手绘，无外部图片）

| # | 组件 | 内容 | 位置 |
|---|---|---|---|
| 1 | `BeeHive.astro` | 7 六边形字母蜂巢，中心高亮 | 首屏 hero |
| 2 | `FigBeeScoring.astro` | 词长 → 分数柱状图，pangram 额外 +7 用金色段表示 | H2② |
| 3 | `FigBeeRanks.astro` | 九档阶梯图，Genius/Queen Bee 高亮，标今日分数线 | H2③ |
| 4 | `FigPangramAnatomy.astro` | 一个词 + 下方 7 字母逐个打勾，展示「用全 7 个字母」 | H2④ |
| 5 | `FigHintGrid.astro` | 矩阵读图示意（箭头标注行/列/合计含义） | H2⑤ |
| 6 | `GameGlyph` 扩展 | 首页卡片用的蜂巢小图标 | 首页 |
| 7 | `Icon` 新增 `hexagon` | 导航/区块图标 | 全站 |

风格统一要求：线稿 + 单色填充，主色 `--bee`，描边 1.5px，圆角端点；`viewBox` 固定、`width:100%` 自适应；带 `<title>` 无障碍标签。

---

## 11. 实现 Todolist（review 通过后执行）

**数据层**
- [ ] `scripts/fetch-spelling-bee.mjs` — 抓 `window.gameData`，解析 today/yesterday/pastPuzzles 共 12 期
- [ ] 计分 / rank / perfect-pangram 计算；接 dictionary API 补每词释义（失败降级为无释义，非致命）
- [ ] 以 `printDate` 为准写文件，**不用系统日期**
- [ ] `src/lib/spelling-bee.ts` — 接 `makePuzzleStore`；期号 = 距 2018-05-09 天数；导出 `hintGrid()` / `twoLetterList()` / `ranks()`
- [ ] `_today.json` 指针

**组件**
- [ ] `BeeHive` / `HintGrid` / `TwoLetterList` / `BeeAnswers` / `BeeHints`（5 级门控阶梯）
- [ ] 5 个 SVG 配图组件 + GameGlyph + Icon `hexagon`

**页面**
- [ ] `src/pages/spelling-bee-answers-today.astro`（本轮**只做这一个**）

**接线**
- [ ] `games.ts` 加 Spelling Bee（live，Word games，accent `#b9770b`，href 复数 URL）
- [ ] `BaseLayout` header 加导航项
- [ ] `astro.config.mjs` 的 `GAMES` 数组加 `spelling-bee`（否则 sitemap 门控失效）
- [ ] `daily-update.yml` **新增 08:10 UTC cron** 跑 Spelling Bee；`git add src/data/spelling-bee`
- [ ] Wordle / Connections 页加反向内链

**验收**
- [ ] `npm run build` 零错误
- [ ] 正文词数 ≥ 1,500（目标 2,400），主词密度脚本核验落在 1–3%
- [ ] 桌面 + 移动截图人工确认
- [ ] 无 JS 环境下五级门控仍可全部展开（渐进增强验证）
- [ ] 答案与 nytimes.com 当日实际 puzzle 抽查比对

---

## 12. 风险

| 风险 | 等级 | 对策 |
|---|---|---|
| KD 57，全站第二高（仅次于 Connections 65–75） | 🟡 中 | 长周期词，靠差异化工具 + 新鲜度慢慢磨；不指望 30 天见效 |
| `window.gameData` 结构变动 | 🟡 中 | 解析失败即 `exit 1` 触发 GitHub 失败邮件；字段缺失降级而非崩溃 |
| Cron 时间错位导致慢一天 | 🟡 中 | 独立 08:10 UTC cron + 以 `printDate` 为准（§3.3） |
| 归档无法回填，深度不如竞品 | 🟢 低 | 上线即有 12 期，每天 +1；一年后 377 期。竞品归档也非护城河 |
| NYT 商标 | 🟢 低 | 仅描述性使用，信息页不做可玩克隆；沿用 Wordle/Connections 已有立场 |

---

## 13. 实现结果（2026-08-27）

### 13.1 验收数据

| 指标 | 目标 | 实测 |
|---|---|---|
| 正文词数 | ≥1,500（目标 2,400） | **2,565** ✅ |
| 主词簇密度 | 1–3% | **1.60%** ✅（精确主词 ×7 + 变体 ×3） |
| 「100 词内不超过 1 次」红线 | 0 违反 | **0** ✅ |
| meta title | ≤60 字符 | 53 ✅ |
| meta description | ≤155 字符 | 135 ✅ |
| JSON-LD | Article/FAQPage/Breadcrumb/HowTo | 4 段全部解析通过 ✅ |
| 答案渲染进 HTML | 34/34 | **34/34** ✅（非客户端拉取） |
| 构建 | 0 错误 | 4,233 页 0 错误 ✅ |
| 移动端横向溢出 | 无 | 无 ✅ |

### 13.2 与原方案的偏差（都有原因）

1. **Pangram 解剖图改用中性示例 `MACHINE`。** 初版把今天真实的 pangram 画进了图里，而这张图位于剧透阶梯**下方且不受门控** —— 等于绕过门控直接剧透。改成固定的虚构字母组示例，并在图注写明「Worked example, not today's answer」。
2. **`Countdown.astro` 做了非破坏性扩展。** 原组件只能倒计时到本地午夜，且用全局选择器更新所有实例。Spelling Bee 是 3:00 AM ET 换题，所以加了 `tz`/`hour`/`accent` 三个可选 prop，并把 tick 改成按实例计算（用 `Intl` 读目标时区墙钟，自动处理夏令时）。**默认行为不变，现有七个页面零影响。**
3. **移动端 hero 不再把蜂巢排到标题上方。** 初版 `order:-1` 把 H1 和四格统计挤出首屏，违反「核心在前」。改为标题→CTA→蜂巢，并给 `BeeHive` 加 `mobileSize`（230→158px）。
4. **释义管线加了词根回退 + 超时预算。** 免费词典 API 对 `-ed`/`-ing` 变位词大量返回 404/522（`chunked`、`ducked`、`dunked`），命中率只有 ~59%。现在失败时回退到词根（`ducked`→`duck`）并在页面上标注「from duck:」。同时发现 API 对个别词会**挂 20 秒再返回 522**，无人值守的 Action 会被拖死 —— 加了单请求 6s 超时 + 整个释义阶段 120s 预算，超时就留空，绝不阻塞发布。
5. **`--refill-defs` 模式。** 只补历史文件里缺失的释义，幂等，用于词典 API 抽风之后回补。
6. **yesterday / archive / hub 内链暂不渲染**（按 §8 约定），等对应页面做出来再开，避免站内死链。

### 13.3 新增/改动文件

```
新增  scripts/fetch-spelling-bee.mjs
新增  src/lib/spelling-bee.ts
新增  src/components/BeeHive.astro          （首屏签名蜂巢）
新增  src/components/BeeHints.astro         （5 级剧透阶梯）
新增  src/components/HintGrid.astro         （护城河 ①）
新增  src/components/TwoLetterList.astro    （护城河 ②）
新增  src/components/BeeAnswers.astro       （护城河 ③：带释义的答案表）
新增  src/components/FigBeeScoring.astro    （SVG 配图）
新增  src/components/FigBeeRanks.astro      （SVG 配图）
新增  src/components/FigPangramAnatomy.astro（SVG 配图）
新增  src/components/FigHintGrid.astro      （SVG 配图）
新增  src/pages/spelling-bee-answers-today.astro
新增  src/data/spelling-bee/                （10 期 + _today.json）
改动  src/components/Countdown.astro        （tz/hour/accent，向后兼容）
改动  src/components/GameGlyph.astro        （蜂巢图形）
改动  src/components/Icon.astro             （hexagon）
改动  src/lib/games.ts                      （第 8 个 live 游戏）
改动  src/layouts/BaseLayout.astro          （导航）
改动  astro.config.mjs                      （GAMES 加 spelling-bee）
改动  .github/workflows/daily-update.yml    （08:10 UTC 独立 cron）
改动  src/pages/wordle-answer-today.astro   （反向内链）
改动  src/pages/connections-answer-today.astro（反向内链）
```

### 13.4 上线前仍需注意

- **首次 Action 运行验证**：08:10 UTC 那条 cron 是新加的，第一次跑完要确认 `_today.json` 指向的是当天而不是前一天。
- **归档页尚未建**，`/spelling-bee/{n}` 和 `/spelling-bee/archive` 目前 404；主力页没有指向它们的链接，但 §4.2 登记的后续页面要尽快补上，否则每天滚掉的历史期数据只存在于仓库里、没有页面承载。
