# Strands 主力页规格 — `/strands-answers-today`

> 批次 2 第 ② 个游戏 · 状态：**已实现，待上线**（2026-08-27）
> 实现结果与偏差见 §11
> 调研日期：2026-08-27 · 数据源实测：2026-08-27 通过
> 上一个页面：`docs/spelling-bee-answers-today-spec.md`（已上线，commit `3e77d71`）

---

## 0. 一句话定位

**把字母盘画出来。** SERP 首页没有一家竞品渲染 Strands 的 8×6 字母盘，更没人标出主题词在盘上的走位 —— 而 NYT 的接口把整块盘和每个词的精确坐标都给了我们。这是全站目前最锋利的一个差异点。

---

## 1. 关键词方案

### 1.1 核心簇（用户 SEO 工具实测，2026-08-27，美国/桌面）

| 关键词 | 美国量 | KD | 用途 |
|---|---:|---:|---|
| **strands answers today** | **74.0K** | 56 | **主关键词** → H1 / title / URL |
| strands answer today（单数） | 6.6K | 50 | 正文自然变体 |
| today's strands answers | 6.6K | 49 | 首段 / FAQ |
| strands today answer | 3.6K | 54 | 正文变体 |
| todays strands answers | 3.6K | 56 | 正文变体 |
| what is today's strands answer | 90 | 49 | FAQ 原句 |
| what is today's strands answers | 90 | 50 | FAQ 原句 |
| what are the answers for strands today | 70 | 40 | FAQ 原句 |
| what are the answers to strands today | 70 | 53 | FAQ 原句 |
| what is the strands answer today | 110 | 43 | FAQ 原句 |

- 整簇：**772 个关键词 / 130.1K 总搜索量**（问题类 52 词 / 1.0K）；全球 11.9K（主词，US 6.6K / UK 2.4K / CA 1.0K / AU 880 / ES 320 / NL 260）
- 意图：**纯信息型**；CPC $0、竞争激烈程度 0.33 —— 与 Spelling Bee 同型
- 子主题（工具给出）：`todays strand`、`strands hint`、`strands today answers`、`nyt strands hint today`、`spangrams`
- **整簇比 Spelling Bee（111K）更大，KD 56 略高于 57 以外的其他词，属同一梯队**

### 1.2 URL 决策：**用复数**

`strands answers today`（74.0K）是 `strands answer today`（6.6K）的 **11 倍**。URL 定为：

```
/strands-answers-today
```

与 Spelling Bee 同样的破例，理由更硬。（站内 `/{game}-answer-today` 单数约定现在有两个例外，都由主词形态决定，不是随意破。）

### 1.3 密度执行标准

计法：`主词出现次数 × 短语词数 ÷ 正文总词数`。正文目标 ≈ **2,400 词**：

| 词 | 目标次数 | 密度贡献 |
|---|---:|---:|
| `strands answers today`（精确，3 词） | 8–10 | 1.0%–1.25% |
| `today's strands answers` | 3–4 | 0.38%–0.5% |
| `strands answer today`（单数） | 2–3 | 0.25%–0.38% |
| **合计** | — | **≈ 1.6%–2.1%** ✅ 落在 1–3% |

> ⚠️ 红线：任何 100 词窗口内主词不得出现 2 次以上。构建后用 Spelling Bee 那套脚本核验。

---

## 2. 竞品调研（2026-08-27 实扒）

| 竞品 | 画字母盘 | 标主题词走位 | 剧透门控 | 官方 clue | 非主题提示词 | 正文量 |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **word.tips** | ❌ | ❌ | ✅ 逐字母 reveal | ✅ | ❌ | 少，以列表为主 |
| **wordfinder**（YourDictionary） | ❌ | ❌ | ❌ **答案裸奔** | ❌ | ❌ | 多（含长归档） |
| **wordsrated** | ❌ | ❌ | ✅ JS 渐进 | ✅ | ✅ 500+ 词 | 中 |
| **Tom's Guide / TechRadar** | ❌ | ❌ | 长引子拖延 | ✅ | ❌ | 多（媒体腔） |
| **HinToday（本方案）** | ✅ | ✅ **独家** | ✅ 六级 | ✅ | ✅ 官方全量 1,397 | 2,400 |

### 2.1 缺口

**一家都没有画盘。** wordsrated 最接近 —— 它给「起始字母 + 方向」的文字描述，等于用文字笨拙地替代一张图。这说明**需求存在**（玩家想知道词在哪），但**没人满足**。

wordfinder 甚至完全不做剧透保护，答案直接裸奔（和它的 Spelling Bee 页同一个毛病）。

### 2.2 三个差异点

1. **真实字母盘（零剧透）** —— 盘面本身不是答案，是你打开游戏就看到的东西。放首屏既是最好的视觉锚点，又对「我想对着盘想一想」的用户有真实用处。**竞品零家有。**
2. **解开的盘：主题词走位图** —— 用 `themeCoords` / `spangramCoords` 把每个词的蛇形路径画在盘上，spangram 单独高亮。这是门控最深的一级，也是这一页真正的护城河。**竞品零家有。**
3. **官方非主题提示词全量表** —— 游戏里每找到 3 个非主题词换 1 次提示，所以「还有哪些词能凑提示」是真实需求。NYT 直接给了 **1,397 个**，我们是原始官方列表，不是猜的。wordsrated 只有 500+。

---

## 3. 数据源（2026-08-27 实测通过）

**端点**：`https://www.nytimes.com/svc/strands/v2/{YYYY-MM-DD}.json`（明文，无需鉴权）

```
{ status, id, printDate, editor, constructors,
  clue,            // 官方主题线索，如 "Spiraling definitions"
  spangram,        // "WHATATWIST"
  themeWords[],    // ["DANCE","DISTORTION","HAIRSTYLE","SPRAIN","SURPRISE"]
  startingBoard[], // 8 行 × 6 字母：["IAHAWE","RYTHIS",...]
  themeCoords{},   // 每个主题词的逐格坐标 [[row,col],...]
  spangramCoords[],// spangram 的逐格坐标
  solutions[] }    // 1,397 个非主题有效词
```

| 项 | 结论 |
|---|---|
| **可提前预取** | 实测 +1/+2/+3 天全部 200 → **直接进现有 04:00 UTC cron，不需要像 Spelling Bee 那样单开** |
| **可全量回填** | 最早 `2024-03-04` 有数据，`2024-03-03` 及更早 404 → **#1 = 2024-03-04**，到今天共 **907 期** |
| **⚠️ `id` 是陷阱** | 2026-08-27 是 `id=1094`，2026-08-28 却是 `id=1081` —— **非单调，绝不可当期号**（同 Wordle / Connections 的坑） |
| **期号公式已交叉验证** | 距 2024-03-04 的天数 +1 → 2026-08-27 = **#907**，与 wordfinder、Tom's Guide 两家独立发布的期号**完全一致** ✅ |
| **本地开发** | 抓 NYT 需 `NODE_USE_ENV_PROXY=1`（同 Wordle / Connections / Spelling Bee） |

### 3.1 回填规模的代价（需要你知道）

全量回填 907 期 → 每期一个 `[n]` 页。但 `INDEX_WINDOW=90` 门控会把 90 期以外的自动 `noindex` + 移出 sitemap，所以**只有最近 90 期进索引**，其余作为长尾和内链存在。构建页数 +907，总页数从 4,233 → 约 5,140，构建时间预计 +3~5 秒。可接受。

**本轮只做主力页**，回填在做归档页时再执行。

---

## 4. URL 与页面矩阵

**本轮只做**：`/strands-answers-today`（复数，见 §1.2）

后续登记（一次一个，不批量）：`/strands-yesterday`、`/strands/{n}`、`/strands/archive`、`/strands/`（hub）。

⚠️ 同 Spelling Bee：**指向尚未存在页面的内链一律不渲染**，避免站内死链。

---

## 5. 页面结构（核心在前，SEO 在后）

### 5.1 折叠线以上

```
面包屑  Home › Strands Answer Today
───────────────────────────────────────────────
HERO（plum 渐变带）
  eyebrow   NYT STRANDS · #907 · Thursday, August 27, 2026
  H1        Strands Answers Today
  副标      Today's board, the official clue, the spangram and all
            5 theme words — each one gated.
  [SVG 字母盘]  真实 8×6 盘面，零剧透
───────────────────────────────────────────────
AT-A-GLANCE 四格
  Clue "Spiraling definitions" | 5 Theme words | Spangram 10 letters | Difficulty x/10
───────────────────────────────────────────────
剧透阶梯（native <details>，六级）
  ▸ 1 今日官方 clue（原样给，游戏里本来就有）
  ▸ 2 Spangram 的形状：长度 / 首字母 / 元音数 / 横穿还是纵贯
  ▸ 3 每个主题词的首字母 + 长度
  ▸ 4 🔓 Reveal the spangram
  ▸ 5 🔓 Reveal all theme words
  ▸ 6 🔓 Reveal the solved board（★ 走位图，护城河）
```

**盘面放首屏是这一页的核心决策**：它不剧透，却是唯一一个「一眼就知道这页比别人强」的元素。引子文案上限 **40 词**。

### 5.2 折叠线以下

```
6.  非主题提示词表（可折叠，1,397 词，用于游戏内换提示）
7.  Countdown（本地午夜，同 Connections）
8.  AdSlot [top]
9.  Recent 期卡片（无链接，归档页未建）
10. ───── 分隔线 ─────
11. H2  What Is NYT Strands?                              ~280 词
12. H2  What Is a Spangram?                               ~320 词 + SVG 图
13. H2  How to Read Today's Solved Board                  ~300 词 + SVG 图
14. AdSlot [mid]
15. H2  How to Earn Hints Without Spoiling the Answer     ~350 词
16. H2  6 Tactics for Cracking the Theme Faster           ~450 词
17. H2  Strands vs Wordle vs Connections                  ~250 词 + 对比表
18. H2  FAQ                                               ~450 词（8 问）
19. 作者署名 + Last updated
20. More daily answers（跨游戏内链）
```

**正文合计 ≈ 2,400 词** ✅

---

## 6. 内容大纲（逐节写作指令）

### H2 ① What Is NYT Strands?（~280 词）
- LLM 可直接引用的一句话定义（<50 词）：
  > NYT Strands is a daily word-search puzzle on an 8×6 letter board. Every letter belongs to exactly one answer: a set of theme words plus one spangram that touches two opposite sides of the board and names the theme.
- 编辑 Tracy Bennett、每日换题、与 Wordle/Connections 的关系
- **原创事实点**：盘上每个字母都恰好属于一个答案 —— 这是 Strands 与普通 word search 的根本区别，也是最有用的解题约束（很多攻略不讲）

### H2 ② What Is a Spangram?（~320 词，**吃 `strands spangram today` 词**）
- 定义：横穿或纵贯、连接两条对边、点题
- 与主题词的区别：不一定是单个单词，常是短语拼接（今日 `WHATATWIST`）
- 用今日真实数据举例（长度 / 起止边）
- 配 SVG「spangram 解剖图」

### H2 ③ How to Read Today's Solved Board（~300 词）
- 解释走位图怎么看（每格属于一个词、路径可斜向、不可重复用格）
- **承接 HowTo schema**
- 配 SVG 读图示意

### H2 ④ How to Earn Hints Without Spoiling the Answer（~350 词，**原创角度**）
- 游戏机制：每找到 3 个非主题词 → 换 1 次提示（提示会点亮一个主题词的位置）
- 所以「刷非主题词」是官方认可的、不剧透的求助方式
- 指向本页的 1,397 词表：怎么用它刷提示而不看答案
- **这一节是本页与竞品在意图上的最大分野** —— 别人只给答案，我们给「不看答案也能过关」的路径

### H2 ⑤ 6 Tactics for Cracking the Theme Faster（~450 词，原创资产）
1. 先读 clue，把它当谜面而不是说明
2. 找 spangram 优先：它必然贴两条对边，从边缘字母入手
3. 长词优先：盘上 48 格 / 5~7 个词 → 平均 7~9 字母，别找短词
4. 用「每格只属于一个词」反推：已解出的词把盘切成孤岛，孤岛的形状限定了剩下词的长度
5. 卡住就刷非主题词换提示（见 H2④），比看答案便宜
6. 注意 spangram 常是短语（`WHATATWIST` = what a twist），不要只想单词

### H2 ⑥ Strands vs Wordle vs Connections（~250 词）
- 对比表 + 三条内链

### H2 ⑦ FAQ（8 问，~450 词）
1. What is today's Strands answer?（主词原句）
2. What is today's Strands spangram?
3. How many theme words are in today's Strands?
4. What is today's Strands clue/theme?
5. How do you get hints in Strands?
6. Does every letter on the board get used?
7. What time does Strands reset?
8. Can I play past Strands puzzles?

---

## 7. Meta / Schema

```
title (≤60):  Strands Answers Today – Spangram & Hints (#907)
description (≤155):
  Today's NYT Strands answer, spangram and all 5 theme words for
  Aug 27 (#907), plus the solved board. Hints first, answers when
  you're ready.
```

JSON-LD 四段（同 Spelling Bee）：**Article + FAQPage + BreadcrumbList + HowTo**（HowTo 由 H2③ 生成）。

---

## 8. UI 设计规范

### 8.1 主题色 —— 第九个 accent

已用八色：蓝 Contexto / 绿 Wordle / 靛 Connections / teal Globle / sky Worldle / 深红 Flagle / 紫 Tradle / 蜂蜜金 Spelling Bee。

**Strands = 梅子紫（plum）**：

```css
--str:        #a21caf;  /* 文字/链接安全色 */
--str-hero-1: #c026d3;  /* hero 渐变起 */
--str-hero-2: #86198f;  /* hero 渐变止 */
--str-soft:   #fbeafd;
--str-ink:    #4a044e;
```

> 与 Tradle 紫 `#7c3aed` 的区分：Tradle 偏蓝紫，Strands 偏品红紫。这是剩下最清晰可辨的色相。
> ⚠️ **spangram 徽标不要用金色** —— 金是 Spelling Bee 的身份色，跨页撞色会削弱两个游戏的辨识度。spangram 用 `--str-hero-1` 实心 + 白字。

### 8.2 母题：蛇形路径（the strand）

- 区块分隔线用一条细的蛇形折线（SVG），呼应盘上的走位
- 卡片 hover 时路径微微流动（`prefers-reduced-motion` 下关闭）

### 8.3 字母盘组件（signature）

`StrandsBoard.astro` —— 8 行 × 6 列圆形字母格：

- 未解状态：白底 + `--line` 描边 + 深色字母
- 解开状态（`solved` prop）：主题词格填 `--str-soft` + `--str` 描边；spangram 格填 `--str-hero-1` + 白字
- **走位路径**：在格子下方画连接线（SVG `<polyline>`，圆角端点），每个词一条，路径颜色 = `--str`，spangram 路径加粗
- 每个词一个 `<title>` + `aria-label`，无障碍可读
- 移动端：格子缩到 34px，整盘 `max-width: 100%`，绝不横向溢出
- **纯 SVG + CSS，零 JS**

### 8.4 SVG 配图清单（全部手绘）

| # | 组件 | 内容 |
|---|---|---|
| 1 | `StrandsBoard.astro` | 8×6 盘，支持 `solved` 走位渲染（首屏 + 第 6 级门控复用同一组件） |
| 2 | `FigSpangram.astro` | spangram 解剖：一条路径贴住两条对边 |
| 3 | `FigStrandsRules.astro` | 「每格只属于一个词」示意 |
| 4 | `FigHintEconomy.astro` | 3 个非主题词 → 1 次提示的机制图 |
| 5 | `GameGlyph` 扩展 | 蛇形路径小图标 |
| 6 | `Icon` 新增 `strand` | — |

风格同全站：线稿 + 单色填充，主色 `--str`，描边 1.5px，`viewBox` 固定，带 `<title>`。

### 8.5 剧透门控

六级全部 native `<details>`，零 JS 可用。第 4/5/6 级用 `--reveal` 绿色 unlock 语言（全站一致）。**第 6 级 summary 必须写明「会画出每个词在盘上的位置」**，因为它是最彻底的剧透。

---

## 9. 实现 Todolist（review 通过后执行）

**数据层**
- [ ] `scripts/fetch-strands.mjs` — 期号 = 距 2024-03-04 天数 +1（**不用 `id`**）；`--days` 预取 / `--back` 回填
- [ ] `src/lib/strands.ts` — `makePuzzleStore`；导出 `board()` / `themePaths()` / `spangramPath()` / `difficulty()`
- [ ] 本轮只抓最近若干期（够主力页 + Recent 用），全量 907 期回填留到做归档页时

**组件**
- [ ] `StrandsBoard`（含 solved 走位）/ `StrandsHints`（六级阶梯）/ `ThemeWordList` / `HintWordList`
- [ ] 4 个 SVG 配图 + GameGlyph + Icon `strand`

**页面**
- [ ] `src/pages/strands-answers-today.astro`（**本轮只做这一个**）

**接线**
- [ ] `games.ts` 加 Strands（live，Word games，accent `#a21caf`）
- [ ] `BaseLayout` header 加导航（⚠️ 导航已有 9 项，加到 10 项要看移动端换行，必要时改成两级或收进「More」）
- [ ] `astro.config.mjs` 的 `GAMES` 加 `strands`
- [ ] `daily-update.yml` 加 `node scripts/fetch-strands.mjs --days 3` 到**现有 04:00 那条**（不需要新 cron）+ `git add src/data/strands`
- [ ] Wordle / Connections / Spelling Bee 三页加反向内链

**验收**（同 Spelling Bee 那套）
- [ ] build 0 错误
- [ ] 正文 ≥1,500 词、主词密度 1–3%、0 处堆砌
- [ ] 主题词 + spangram 全部渲染进 HTML
- [ ] 桌面 / 移动截图人工确认，盘面在 390px 下不溢出
- [ ] 无 JS 下六级门控可全部展开
- [ ] 答案与 nytimes.com 当日实际 puzzle 抽查比对

---

## 10. 风险

| 风险 | 等级 | 对策 |
|---|---|---|
| ~~关键词未核~~ | ✅ 已解决 | 2026-08-27 用户实测补齐（§1）；URL 定复数 |
| 走位图渲染复杂度（斜向路径 + 移动端） | 🟡 中 | 先用固定格距的 SVG 坐标系，路径就是折线；移动端整体缩放而非重排 |
| 导航栏已 9 项，再加会挤 | 🟡 中 | 实现时一并看移动端；必要时导航改版（独立小任务） |
| `svc/strands/v2` 结构变动 | 🟢 低 | 解析失败即 `exit 1` 触发失败邮件；字段缺失降级 |
| NYT 商标 | 🟢 低 | 描述性使用，信息页不做可玩克隆，沿用既有立场 |

---

## 11. 实现结果（2026-08-27）

### 11.1 验收数据

| 指标 | 目标 | 实测 |
|---|---|---|
| 正文词数 | ≥1,500 | **2,422** ✅ |
| 主词密度 | 1–3% | **1.36%** ✅ |
| 「100 词内不超 1 次」红线 | 0 | **0** ✅ |
| 主题词 + spangram 渲染进 HTML | 全部 | 5/5 + spangram ✅ |
| JSON-LD | 4 段 | Article / FAQPage / Breadcrumb / HowTo ✅ |
| title / description | ≤60 / ≤155 | 51 / 141 ✅ |
| 配图 | 全自绘 SVG | **9 个 inline SVG，0 外部资源** ✅ |
| 构建 | 0 错误 | 4,234 页 ✅ |
| 移动端横向溢出 | 无 | 无（390px 实测） ✅ |
| 反向内链 | Wordle / Connections / Spelling Bee | 三处全部生效 ✅ |

### 11.2 与 spec 的偏差

1. **提示数量的算法错了，已修。** 初版 `hintsAvailable = floor(非主题词数 / 3)`，今天算出 **465 次提示** —— 算术没错但荒谬：提示是用来点亮主题词的，只有 5 个主题词就最多用 5 次。已改成 `min(floor(count/3), themeWords.length)`，并新增 `wordsToHintEverything()`（= 主题词数 × 3），文案改成「15 个非主题词就能点亮全部 5 个主题词，池子永远不是瓶颈」。**这是页面上会被读者当真的数字，必须准确。**
2. **走位盘用一词一色，而非全站单色。** 相邻主题词在盘上贴着走，单一颜色会糊成一片。改用梅子色系的 8 色调色板按主题词序分配，spangram 用最深的 `--str-ink` 实心格 + 白字，视觉上「锁死」。
3. **Countdown 用本地午夜**（沿用 Connections/Wordle），未像 Spelling Bee 那样单独指定时区。Strands 是 NYT 主线游戏，与 Connections 同一换题节奏。

### 11.3 新增/改动文件

```
新增  scripts/fetch-strands.mjs
新增  src/lib/strands.ts
新增  src/components/StrandsBoard.astro     （★ 护城河：未解 + 走位两态复用）
新增  src/components/StrandsHints.astro     （六级门控）
新增  src/components/FigSpangram.astro
新增  src/components/FigStrandsRules.astro
新增  src/components/FigHintEconomy.astro
新增  src/pages/strands-answers-today.astro
新增  src/data/strands/                     （12 期 + _today.json）
改动  src/components/GameGlyph.astro / Icon.astro
改动  src/lib/games.ts / src/layouts/BaseLayout.astro / astro.config.mjs
改动  .github/workflows/daily-update.yml    （进 04:00 那条，不需要新 cron）
改动  wordle / connections / spelling-bee 三个主力页（反向内链）
```

### 11.4 遗留

- **导航栏已 10 项**，移动端折三行。这是全站问题（不是本页引入，但本页让它更明显），应作为**独立任务**处理：收进「More」下拉，或改成两级导航。
- **全量回填 907 期未执行**，留到做归档页时。届时注意 `hintWords` 字段是数据体积大头（约 13KB/期 × 907 ≈ 12MB），归档 `[n]` 页不应渲染完整词表。
