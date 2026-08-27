# Letter Boxed 主力页规格 — `/letter-boxed-answers`

> 批次 2 第 ③ 个游戏 · 状态：**已实现，待上线**（2026-08-27）
> 实现结果见 §10
> 调研 + 数据源实测：2026-08-27
> 前两个：`spelling-bee-answers-today-spec.md`（已上线 `3e77d71`）、`strands-answers-today-spec.md`（已上线 `3e579e6`）

---

## 0. 一句话定位

Letter Boxed 的解法有无数种，所以「答案」本身是模糊的 —— **只有 NYT 自己发布的那个官方解是权威答案，而竞品一家都没有给**。我们给官方解、给官方 par、给当日全部有效词，并把解法路径画在方框上。

---

## 1. 关键词方案

### 1.1 ⚠️ 先说词义污染（这决定了主词不能选错）

`letter boxed` 裸词 **135.0K / KD 56**，但**不能用作主词**：

- 全球分布异常：TR 60.5K、ID 49.5K、PH 33.1K、AR 27.1K、MX 27.1K —— 非英语市场占了大半
- 问题列表前排全是邮政查询：`how to address a letter to a po box` 1.3K、`how to address a letter to po box` 880、`can you send a certified letter to a po box` 590
- 子主题里混着 `letterboxd game` —— 那是电影社交站 Letterboxd

**这个词同时承载三件事**：NYT 游戏 / 实体信箱与 PO Box / Letterboxd 影评站。打它等于和邮局、影评站抢流量。

### 1.2 核心簇（用户 SEO 工具实测，2026-08-27，美国/桌面）

| 关键词 | 美国量 | KD | 用途 |
|---|---:|---:|---|
| **letter boxed answers** | **18.1K** | **19（易）** | **主关键词** → H1 / title / URL |
| letter boxed answer today | 4.4K | 23 | 正文 / FAQ |
| letter boxed answers today | 3.6K | 27 | 正文变体 |
| letter box answers | 2.9K | 23 | 正文变体（注意是拼写变体，不是邮政意图） |
| letter boxed answer | 1.9K | 32 | 正文变体 |
| what is the answer to today's letter boxed | 20 | — | FAQ 原句 |
| what is today's letter boxed answer | 10 | — | FAQ 原句 |

- 整簇：**263 词 / 38.9K**；全球 25.1K（US 18.1K / UK 3.6K / CA 1.9K / AU 1.0K）
- 意图：纯信息型；CPC $0、竞争激烈程度 0.33
- 子主题：`letterbox hint`、`letter boxed hints`、`letter box hint`

### 1.3 **KD 19 是全站最低，这一页值得多花力气**

对比我们做过的：Connections 65–75 / Spelling Bee 57 / Strands 56 / **Letter Boxed 19**。

18.1K 的量配 KD 19，对一个新域名来说是目前**最有可能真正拿下**的词。工具提示只需要 16 个引荐域名 —— 我们现在是 0，但这是唯一一个「内容做扎实就有机会」的量级。

### 1.4 URL：`/letter-boxed-answers`（**不带 today**）

主词 `letter boxed answers`（18.1K / KD 19）**本身不含 "today"**，且比两个 today 变体加起来（8.0K）还大一倍多。URL 精确匹配主词优先。

> 站内 `/{game}-answer-today` 约定至此有三个例外，全部由主词形态决定：Spelling Bee 用复数、Strands 用复数、Letter Boxed 去掉 today。**标题里仍带 Today**，承接两个 today 变体。

### 1.5 密度执行标准

正文目标 ≈ **2,400 词**：

| 词 | 目标次数 | 密度贡献 |
|---|---:|---:|
| `letter boxed answers`（精确，3 词） | 8–10 | 1.0%–1.25% |
| `letter boxed answer today` | 3 | 0.5% |
| `letter boxed answers today` | 2–3 | 0.25%–0.38% |
| **合计** | — | **≈ 1.75%–2.1%** ✅ 落在 1–3% |

> ⚠️ 红线同前：任何 100 词窗口内主词不得超过 1 次。构建后脚本核验。

---

## 2. 竞品调研（2026-08-27 实扒）

| 竞品 | 画方框 | **par** | **NYT 官方解** | 昨日解 | 全量有效词 | 正文量 |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **word.tips** | ❌ | ❌ | ❌ 只给自算方案 | 有但无上下文 | ❌ | 500+ 行，几乎全是玩法指南 |
| **connectionssolver.com** | 交互输入格 | ❌ | ❌ | ❌ | ❌ | 1,200–1,500 |
| **letter-boxed-answers.com** | ✅ 交互框 | ❌ | ❌ | ❌ | ❌ | 少，且塞了 6 条用户「好评」 |
| **thewordfinder / letterboxdsolver / gameletterboxed / nytgamesolver** | solver 工具为主 | ❌ | ❌ | ❌ | ❌ | — |
| **HinToday（本方案）** | ✅ **含解法路径** | ✅ | ✅ **独家** | ✅ | ✅ 官方全量 | 2,400 |

### 2.1 缺口

**这个品类被 solver 工具站占据**（输入字母 → 算解法），但它们都在解决「帮我算一个解」，**没有一家回答「NYT 今天的官方答案是什么」**。

而 Letter Boxed 的解法是多解的 —— 你和我可能都通关，但用的词完全不同。所以「今天的答案」这个查询，**唯一确定的所指就是 NYT 自己发布的那个解**。竞品全部拿自己的算法解冒充答案，我们给的是官方原文。

### 2.2 四个差异点

1. **NYT 官方解（`ourSolution`）** —— 全场唯一。今日 `VIBRANCY → YOUTH`。
2. **官方 par（`par`）** —— 全场唯一。NYT 给出的目标词数（今日 5，明日 6）。竞品连提都没提，但这是玩家判断「我打得好不好」的唯一标尺。
3. **解法路径画在方框上** —— 把 `VIBRANCY → YOUTH` 的每一步在四条边之间连线。类似 Strands 的走位盘，竞品的交互框只是输入控件，不画解。
4. **官方当日有效词全量表（`dictionary`）** —— 今日 364 个（区间实测 364–1,722）。给想自己解出来的人用，不剧透官方解。

### 2.3 未覆盖的相邻意图（本轮不做，登记）

`letter boxed solver` 是一个独立的大意图（至少 5 家竞品以它为主打）。那是**交互工具**，不是内容页，属于「批次 3 工具页」的范畴。与用户提的 unlimited 游戏是同一类东西。

---

## 3. 数据源（2026-08-27 实测通过）

**端点**：`https://www.nytimes.com/svc/letter-boxed/v1/{YYYY-MM-DD}.json`（明文，无需鉴权）

> 这个端点在 `puzzles/letter-boxed` 页面上找不到，是探测出来的。HTML 页里的 `window.gameData` 只有今天 + 昨天；这个端点可以按任意日期取。

```
{ id, printDate, date,
  sides[4],            // ["INT","BAY","RUC","VOH"] 每边 3 字母
  ourSolution[],       // ["VIBRANCY","YOUTH"] —— NYT 官方解
  par,                 // 5
  dictionary[],        // 当日全部有效词（364–1722）
  yesterdaysSolution[], yesterdaysSides[],
  editor, isFree }
```

| 项 | 结论 |
|---|---|
| **可预取** | +1/+2/+3 天全部 200 → **进现有 04:00 UTC cron，不需要新 cron** |
| **不受换题时刻牵制** | 因为可按日期取数，不像 Spelling Bee 要等页面翻页 |
| **可全量回填** | 最早 **2018-12-17**（2018-12-16 及更早 404）→ 到今天共 **2,811 期**，比 Wordle 的 1,865 期还深 |
| **⚠️ `id` 是陷阱（实测）** | **不单调**：08-26=2823、08-27=**2821**、08-28=2824。与 Wordle/Connections/Strands 同一个坑 —— 绝不可当期号，也绝不可写进归档 URL |
| **期号公式** | 距 2018-12-17 的天数 +1；今日 = #2811。仅作归档 URL 键 |
| **页面不显示期号** | 同 Spelling Bee：一律显示日期。竞品（word.tips 标题写 #2823）用的正是那个不稳定字段，跟着写会自相矛盾 |

### 3.1 回填的代价（本轮不做）

2,811 期 × 每期含 dictionary（平均约 800 词）→ 数据体积会很大。**归档页阶段必须丢弃 `dictionary` 字段**（只保留 sides / ourSolution / par），否则仓库和构建都会被拖垮。本轮只抓最近若干期。

---

## 4. 页面结构

### 4.1 折叠线以上

```
面包屑  Home › Letter Boxed Answers
───────────────────────────────────────────────
HERO（新 accent 渐变带）
  eyebrow   NYT LETTER BOXED · Thursday, August 27, 2026
  H1        Letter Boxed Answers
  副标      Today's letters, the official NYT solution, par, and every
            valid word — each behind a step.
  [SVG 方框]  真实四边字母框，零剧透
───────────────────────────────────────────────
AT-A-GLANCE 四格
  Par 5  |  NYT solved it in 2  |  364 valid words  |  Difficulty x/10
───────────────────────────────────────────────
剧透阶梯（native <details>，五级）
  ▸ 1 Shape of the official solution（几个词、各多长，不给字母）
  ▸ 2 First letters（每个词的首字母）
  ▸ 3 🔓 The first word
  ▸ 4 🔓 The full official NYT solution
  ▸ 5 🔓 The solution drawn on the box（★ 路径图）
```

### 4.2 折叠线以下

```
6.  全部有效词表（可折叠，官方 dictionary）
7.  Yesterday's puzzle（sides + solution，payload 自带）
8.  Countdown
9.  AdSlot [top]
10. Recent 期（无链接，归档未建）
11. ───── 分隔线 ─────
12. H2  What Is NYT Letter Boxed?                          ~300 词
13. H2  What Par Means (And Why Today's Is 5)              ~320 词  ← 竞品零覆盖
14. H2  How to Read Today's Solution Path                  ~280 词 + SVG（HowTo schema）
15. AdSlot [mid]
16. H2  How to Find a Two-Word Solution                    ~450 词
17. H2  Letter Boxed vs Spelling Bee vs Strands            ~250 词
18. H2  FAQ                                                ~450 词（8 问）
19. 作者署名 + More daily answers
```

**正文 ≈ 2,400 词** ✅

### 4.3 必须有的消歧段（由 §1.1 的词义污染倒逼）

首屏下方 authority 段必须明确三件事：

> 这是 **NYT 的 Letter Boxed 文字谜题** —— 不是 **Letterboxd**（电影社交站），也不是实体**信箱 / PO Box**。

竞品没人做这件事，而 SERP 显示这三种意图混在一起。做消歧同时服务用户和搜索引擎。

---

## 5. 内容大纲要点

### H2 ② What Par Means（竞品零覆盖，本页的原创角度）
- par 是 NYT 给的目标词数；今日 5 = 「5 个词以内算达标」
- 官方解只用 2 个词 → 官方解**远好于 par**，这是常态
- 解释为什么：par 是给普通玩家的合理目标，官方解是编辑精心构造的炫技
- 用实测数据举例：par 区间 4–6，官方解几乎恒为 2 词（实测 2018-12-17 首期甚至是 **1 词** `CENTRIFUGALS`）

### H2 ④ How to Find a Two-Word Solution（原创资产）
1. 先清难字母（J/K/Q/X/Z），立刻配元音
2. 盯住尾字母 —— 它是下一个词的首字母
3. 12 个字母 ÷ 2 词 ≈ 每词 7 字母起，别找短词
4. 同边字母不能连用 —— 这是最常被忽略的约束，也是最有用的剪枝
5. 常见后缀 `-ING/-ION/-ATE/-IVE` 往往能吃掉一堆字母
6. 首字母和尾字母重合的词（如 `YOUTH` 接 `VIBRANCY` 的 Y）是接龙的关键

---

## 6. Meta / Schema

```
title (≤60):  Letter Boxed Answers Today – NYT Solution (Aug 27)
description (≤155):
  Today's NYT Letter Boxed answers: the official two-word solution,
  par, every valid word and the solution drawn on the box. Hints
  first, answer after.
```

JSON-LD 四段：**Article + FAQPage + BreadcrumbList + HowTo**（HowTo 由 H2③ 生成）。

---

## 7. UI 设计规范

### 7.1 主题色 —— 第十个 accent

已用九色：蓝 Contexto / 绿 Wordle / 靛 Connections / 蜂蜜金 Spelling Bee / 梅子紫 Strands / teal Globle / sky Worldle / 深红 Flagle / 紫 Tradle。

**Letter Boxed = 石板蓝灰（slate）**：

```css
--lb:        #334155;  /* 文字安全色 */
--lb-hero-1: #475569;  /* hero 渐变起 */
--lb-hero-2: #1e293b;  /* hero 渐变止 */
--lb-soft:   #f1f5f9;
--lb-ink:    #0f172a;
```

> 理由：其余色相已被占满，而 Letter Boxed 的视觉母题是**一个方框**（几何、克制），中性石板色比再挤一个彩色更合适，也和其他九个游戏拉开距离。

### 7.2 母题：方框（the box）

- 区块标题左侧用小方角标记
- hero 背景用极淡的方格纹

### 7.3 方框组件（signature）

`LetterBox.astro` —— 一个正方形，四边各 3 个字母：

- 未解状态：方框描边 + 12 个字母圆点（上下边水平排列，左右边垂直排列）
- 解开状态（`solution` prop）：把 `ourSolution` 的每一步在字母之间连线，词与词之间用不同粗细/虚实区分，接龙的那个共享字母高亮
- 纯 inline SVG，零 JS；移动端整体缩放不重排

### 7.4 SVG 配图清单

| # | 组件 | 内容 |
|---|---|---|
| 1 | `LetterBox.astro` | 四边字母框，支持解法路径（首屏 + 第 5 级复用） |
| 2 | `FigLetterBoxRules.astro` | 「同边不能连用」+「尾字母接首字母」两条规则示意 |
| 3 | `FigPar.astro` | par vs 官方解词数对比条 |
| 4 | `GameGlyph` / `Icon` 扩展 | 方框小图标 |

---

## 8. 实现 Todolist

**数据层**
- [ ] `scripts/fetch-letter-boxed.mjs` — `svc/letter-boxed/v1/{date}.json`；`--days` 预取 / `--back` 回填；**期号 = 距 2018-12-17 天数**，绝不用 `id`
- [ ] `src/lib/letter-boxed.ts` — `makePuzzleStore`；导出 `boxLetters()` / `solutionPath()` / `difficulty()`
- [ ] 本轮只抓最近若干期，**不做 2,811 期全量回填**

**组件**
- [ ] `LetterBox`（未解 + 解法两态）/ `LetterBoxHints`（五级）/ `ValidWordList`
- [ ] 3 个 SVG 配图 + GameGlyph + Icon

**页面**
- [ ] `src/pages/letter-boxed-answers.astro`（本轮只做这一个）

**接线**
- [ ] `games.ts` 加 Letter Boxed（Word games，accent `#334155`）
- [ ] `astro.config.mjs` 的 `GAMES` 加 `letter-boxed`
- [ ] `daily-update.yml` 加到**现有 04:00 那条** + `git add src/data/letter-boxed`
- [ ] 其余 Word games 页加反向内链
- [ ] ⚠️ Word games 分类将有 6 个游戏，检查第二层 chip 条在 390px 下的行数

**验收**（同前两页）
- [ ] build 0 错误 / 正文 ≥1,500 词 / 密度 1–3% / 0 处堆砌
- [ ] 官方解 + par + 有效词表全部渲染进 HTML
- [ ] 桌面 + 移动截图；方框在 390px 不溢出
- [ ] 无 JS 下五级门控可展开
- [ ] 官方解与 nytimes.com 当日实际 puzzle 抽查比对

---

## 9. 风险

| 风险 | 等级 | 对策 |
|---|---|---|
| 词义污染（信箱 / Letterboxd） | 🟡 中 | 主词避开裸词；页面显式消歧（§4.3） |
| ~~期号双轨~~ | ✅ 已解决 | 实测 `id` 不单调，弃用；统一日期推算，页面只显示日期 |
| `dictionary` 字段导致数据膨胀 | 🟡 中 | 回填阶段丢弃该字段（§3.1） |
| solver 意图未覆盖 | 🟢 低 | 已登记为批次 3 工具页 |
| NYT 商标 | 🟢 低 | 描述性使用，信息页，不做可玩克隆 |

---

## 10. 实现结果（2026-08-27）

| 指标 | 目标 | 实测 |
|---|---|---|
| 正文词数 | ≥1,500 | **2,266** ✅ |
| 主词密度 | 1–3% | **1.50%** ✅ |
| 「100 词内不超 1 次」红线 | 0 | **0** ✅ |
| 官方解 / par / 有效词数进 HTML | 全部 | ✅ |
| 消歧段（Letterboxd + 邮政信箱） | 必须有 | ✅ |
| JSON-LD | 4 段 | Article / FAQPage / Breadcrumb / HowTo ✅ |
| title / description | ≤60 / ≤155 | 50 / 148 ✅ |
| 配图 | 全自绘 SVG | 8 个 inline，0 外部 ✅ |
| 构建 | 0 错误 | 4,235 页 ✅ |
| 移动端 | 无溢出 | 390px 无溢出；Word games 6 个 chip 仍 2 行（104px 不变）✅ |
| 反向内链 | Spelling Bee / Strands / Connections | 三处全部生效 ✅ |

### 10.1 与 spec 的偏差

1. **`id` 弃用（spec 已在实现前修正）**：原计划用 NYT `id` 当期号与竞品对齐，实测发现**不单调**（08-26=2823、08-27=2821、08-28=2824），会让归档编号乱序。改回日期推算，页面只显示日期。
2. **难度标定**：12 期实测分布 4–9、均值 6.3，今日 9/10 是最难一期（par 6 + 仅 364 个有效词，全组最薄）。标定合理，未调参。
3. **正文 2,266 而非 2,400**：补到这个量已充分超过下限，再加就是灌水，停手。

### 10.2 遗留

- **2,811 期全量回填未做**。执行时必须带 `--no-dict`（脚本已支持）：`dictionary` 是体积大头（单期最多 3,768 词），全量带上会拖垮仓库和构建。
- `letter boxed solver` 意图未覆盖 —— 交互工具，归入批次 3 / unlimited 那一类。
