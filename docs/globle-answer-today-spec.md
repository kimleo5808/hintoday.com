# 需求文档 · Globle 主力页 `/globle-answer-today`

> 第二个扩展游戏(需求最大,answer 簇 ~20K)。复用 Tradle 建好的国家模板/组件/事实库,
> 只新写 Globle 加密数据源 adapter + 差异化内容(国家档案卡 + 相邻国邻近度)。
> 最后更新:2026-07-20 · 状态:方案已定,待 review 后实现

---

## 1. 页面定位

| 项 | 值 |
|---|---|
| URL | `/globle-answer-today`(稳定 URL,每日刷新) |
| 核心关键词 | `globle answer today`(US 9.9K / KD 30) |
| answer 簇 | globle answer(6.6K)、what is the globle today(1.3K)、what is today's globle(1.3K)、how to play globle |
| 权威游戏 | **globle-game.com**(Abe Train / Trainwreck Labs);globle.org 是无关仿站 |
| 游戏机制 | 猜神秘国家,"越猜越暖"(离答案越近颜色越暖),靠地理邻近度收敛 |
| **freshness** | **无期号!** 全球同一答案,按本地午夜滚动。竞品 5/5 只用日期 + "Updated" 时间戳 |

---

## 2. 竞品调研摘要(5 页拆解 · 2026-07-20)

**竞品**:NME(~550字)、GGRecon(~850字,最全)、TheGamer(点击展开剧透)、Destructoid(最薄)、globleanswers.com(聚合站)。

**品类标配**:三层渐进提示(地区→首字母→首都,首字母/首都常放最后)+ how to play(配色机制)+ 日期/Updated 时间戳 + 昨日/简易 archive + 作者署名 + 跨游戏内链。

**竞品普遍短板 = 超越点**:
| 缺口 | 竞品现状 |
|---|---|
| **国家档案卡**(人口/面积/语言/货币/旗帜) | **0/5 —— 全品类空白** |
| 地图 / 相邻国可视化 | 几乎无(仅 NME 静态图) |
| FAQ + schema(FAQPage/Article) | **5/5 全无** |
| 完整可查往期归档 | 最多 7 条,多为 1 条 |
| 点击展开剧透 / reset 时区说明 / 区分权威站 | 各只 1 家 |
| Globle Capitals 变体覆盖 | 仅聚合站 |

### ⭐ Globle 差异化(替代 Tradle 的出口 treemap)
Globle 核心机制是"地理邻近度",竞品完全没围绕它做内容:
1. **今日国家档案卡** —— 旗帜/大陆/首都/人口/面积/语言/货币/邻国数。填补全品类空白,每字段又是一层提示。
2. **相邻国邻近度卡**(最强差异化)—— 直接映射"越近越暖":列答案国**陆地邻国**(会显示最暖色)+ 同区**近国**(温色)。教学+提示二合一,竞品零覆盖。
3. **迷你定位地图**(可选增强)——高亮答案国+邻国。
4. **距离/配色教学 + 最佳起手国**(常青攻略内容)。
5. **freshness 工程化**——无期号,靠日期+精确时间戳+本地午夜倒计时,按最早时区提前更新吃时区领先。
6. **权威站区分** globle-game.com(E-E-A-T + 防混淆)。

---

## 3. SEO 内容方案(authority-lite · 1500+ 字 · 密度 1–3%)

- **Meta title**(≤60):`Globle Answer Today – Hints & Country ({date}) | HinToday`
- **Meta description**(≤155):`Today's Globle answer and country for {date}, with spoiler-safe hints, a full country file, the neighbours that land warmest, and a reset countdown.`
- **H1**:`Globle Answer Today – {Month Day, Year}`(**日期,无期号**)· 下方 `Updated {date HH:MM GMT}` 时间戳
- **权威声明条**:答案对应 globle-game.com(Abe Train),非 globle.org 仿站

### 正文 H2/H3/H4 大纲(字数预算)
| 层级 | 标题 | 内容 | 字数 |
|---|---|---|---|
| H2 | Today's Globle Hints (spoiler-safe) | 提示梯子引导 | ~110 |
| ├H3 | Hint 1 — Region · H3 Hint 2 — First letter · H3 Hint 3 — Capital | 3 层揭示 | 动态 |
| H2 | Today's Globle Answer ({date}) | 剧透保护 + 点击展开揭示 | ~90 |
| H2 | **Today's Country File** ⭐ | 档案卡:旗帜/大陆/首都/人口/面积/语言/货币/邻国 | ~280 |
| H2 | **Which Guesses Land Closest** ⭐ | 邻国=最暖 + 近国=温 + mini 地图 | ~300 |
| ├H4 | Bordering countries (hottest) · H4 Same-region countries (warm) | | — |
| H2 | Yesterday's Globle Answer | 昨日 + 内链 | ~80 |
| H2 | How to Play Globle(+H3 配色机制/距离读法) | 玩法教学 | ~280 |
| H2 | Best Globle Starting Countries ⭐ | 中心起手国策略 | ~300 |
| H2 | When Does the Next Globle Reset? | 倒计时 + 本地午夜时区说明 | ~90 |
| H2 | Recent Globle Answers | PuzzleCard 归档(复用) | ~100 |
| H2 | Frequently Asked Questions | 6 条 | ~350 |
| — | 作者署名 + related games | E-E-A-T + 内链 | — |

### FAQ(6 条,含 Globle 专属)
1. What is today's Globle answer? 2. Is Globle the same for everyone? 3. When does Globle reset? 4. Does Globle have a puzzle number? 5. How do you play Globle / what do the colours mean? 6. Can I see past Globle answers?

### Schema:Article(dateModified 驱动 freshness)+ FAQPage(竞品全无)+ BreadcrumbList
### 内链:hub `/globle/`、`/globle-yesterday`、`/globle/archive`、`/globle/how-to-play`(支柱)、首页、横向 `/tradle-answer-today` `/contexto-answer-today`
### GEO:国家档案真实统计带来源、一句话定义块("Globle is a daily game where you guess a mystery country using only how warm your guesses run.")、直答式 FAQ、作者署名 + 精确时间戳

---

## 4. UI / 设计方案(frontend-design)

### 专属视觉语言:暖色邻近度
延续站点骨架(Roboto、白底冷灰、卡片、软阴影、frosted header),但 Globle 用**暖色母题**——直接呼应"越近越暖":
- **Hero**:warm sunset 渐变 `--gl-hero-1: #f59e0b`(amber)→ `--gl-hero-2: #c2410c/#b91c1c`(rust/crimson)。与 Tradle 的冷 teal 鲜明区分。
- **Signature motif = proximity-heat ribbon**:冷→暖渐变 `linear-gradient(90deg, #3b82f6, #94a3b8, #fbbf24, #f97316, #ef4444)`。用于 eyebrow 下划线、divider。这就是 Globle 的距离配色语言(类比 Contexto 的 rank-spectrum、Tradle 的 export-ribbon)。

### 逐板块设计
1. **Hero**:warm 渐变卡,eyebrow `GLOBLE · {date}`(proximity-heat 下划线),H1 日期,`Updated ... GMT` 时间戳,双 CTA。
2. **Facts strip**(4 卡):Continent / First letter / Capital / Neighbours(邻国数)。
3. **提示梯子**(3 层,复用 Tradle 提示模式,去掉 top export):色阶**冷→暖**(Hint1 地区=冷蓝 → Hint2 首字母=橙 → Hint3 首都=红/最暖),呼应邻近度;绿色答案揭示(带国旗),支持点击展开。
4. **⭐ Country File 卡**(护照/档案风):左侧大旗帜 + 国家名,右侧字段网格(icon+label+value):大陆·次区域 / 首都 / 人口 / 面积 / 语言 / 货币 / 邻国数。精致的信息卡。
5. **⭐ Proximity 邻近度卡**(页面记忆点):两组暖色 chip —— **Bordering(hottest)** 红色 chip 列陆地邻国(带旗帜)+ **Same region(warm)** 橙色 chip 列同区近国;配一句"Guess these first — they run warmest"。可选 mini 定位地图。用暖色强度直观映射距离。
6. **倒计时**:复用 Countdown + 本地午夜时区说明文字。
7. **Recent**:复用 **PuzzleCard**(需泛化,见下),Globle sub 显示"大陆 · 首都"。
8. **Guide 长文 + FAQ**:H2/H3 分区,proximity-heat divider;FAQ 用 details。
9. **E-E-A-T**:作者署名 + 精确 Updated 时间戳(H1 下 + 页脚)。

### 响应式/深色/无障碍
- 断点 680px:facts 2 列,档案卡字段单列,chip 换行。
- 深色模式复用全局 token;暖色 chip 深色下降饱和。
- proximity 用**文字标签**(Bordering/Same region)+ 颜色双编码,不靠颜色单独传意。

---

## 5. 数据依赖

- **Globle 每日答案**(加密,见 memory `daily-answer-data-sources`):`globle-game.com/answer?day=YYYY-MM-DD&list=197` → AES 解密索引 → 本地 197 国 GeoJSON。⚠️ **必须自愈**:每次从线上 bundle 重抓 AES key + 国家列表顺序 + 索引越界告警(key/list 可能随改版漂移)。`day` 可传未来日期预取。
- **国家事实库扩展**:现有 `facts.json` 缺 人口/面积/语言/货币。mledoze/countries 数据里都有(`population`/`area`/`languages`/`currencies`)→ 扩 `build-country-facts.mjs` 补抓这几个字段。相邻国从 `borders`(ISO2)反查 `facts` 得名称+旗帜。
- **内部期号**:Globle 无官方期号。内部 `puzzleNumber = 距锚点天数`(连续整数,供 store/归档 URL);页面 H1 显示日期不显示期号。
- **Globle 197 国 vs facts 250 国**:Globle 答案空间是它 bundle 里的 197 国;需把 Globle 的国家标识(GeoJSON NAME)映射到我们的 ISO2/facts。做一张 Globle-name→ISO2 映射(一次性,对 Globle 197 国核对)。

---

## 6. 详细 TODO List

### A. 前置基建(部分复用 Tradle,部分新增)
- [ ] 扩展 `scripts/build-country-facts.mjs`:补抓 population / area / languages / currencies,重生成 `facts.json`(不破坏 Tradle 用到的字段)
- [ ] 泛化 `PuzzleCard` 组件:接受通用 {flag, label(#期号或日期), title(国家), sub, href, isToday},Tradle/Globle 共用(Tradle 传 topExport sub,Globle 传 capital sub)
- [ ] `src/lib/globle.ts`(store + difficulty + 相邻国 helper),复用 `lib/puzzle.ts`
- [ ] Globle name→ISO2 映射表(对 Globle bundle 197 国核对)

### B. 数据 adapter(本游戏核心新写)
- [ ] `scripts/fetch-globle.mjs`:抓 bundle 取 AES key+197 国顺序 → `/answer?day=` 解密索引 → 国家 → 查 facts 组装(档案 + 相邻国)→ 写 `src/data/globle/{N}.json`。**自愈 + 越界告警**。--days 预取 + --back 历史回填(注意:历史答案也要能解密——day 参数可回溯)
- [ ] Globle 数据 schema(puzzleNumber(内部)/date/answer(国家)/iso2/flag/hints{continent,region,firstLetter,capital}/countryFile{population,area,languages,currencies}/neighbours[]/nearby[]/updatedAt)
- [ ] 抓最近若干天 + 预取,落库

### C. 组件 & 页面
- [ ] `CountryFile.astro`(档案卡)+ `ProximityCard.astro`(邻近度暖色 chip;mini 地图可选)
- [ ] Globle 提示梯子(3 层,冷→暖色阶,点击展开)——可扩展 TradleHints 或新建 GlobleHints
- [ ] 页面:`globle-answer-today` / `globle-yesterday` / `globle/[n]` / `globle/archive` / `globle/`(hub,吃 how to play globle)
- [ ] warm hero + proximity-heat 母题;facts/倒计时/归档(PuzzleCard)

### D. SEO / 上线
- [ ] Meta(日期驱动,无期号)+ Article/FAQPage/BreadcrumbList schema + Updated 时间戳
- [ ] 内链 ≥6;核心词密度自查;加 sitemap
- [ ] daily-update.yml 接入 fetch-globle;首页 games.ts 点亮 Globle;header 加 Globle
- [ ] build + 截图验证 + 部署

### E. 可选增强
- [ ] mini 定位地图(SVG world + 高亮)
- [ ] Globle Capitals 变体模块

---

## 7. 验收标准
- 正文 ≥1500 字,密度 1–3%,多 H2/H3/H4,段落短。
- 竞品全空白的 **国家档案卡 + 相邻国邻近度** 落地,数据真实。
- 无期号 → freshness 用日期 + 精确时间戳 + 倒计时。
- 三段 schema 过 Rich Results Test;移动端无横向滚动。
- Globle 暖色母题与 Tradle 冷 teal 清晰区分;与站点同骨架。
- Globle adapter 有自愈逻辑(bundle 重抓 key/list + 越界告警)。
