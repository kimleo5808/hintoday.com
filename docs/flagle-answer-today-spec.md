# 需求文档 · Flagle 主力页 `/flagle-answer-today`

> 第 6 个游戏 · teuteuf 家族(同 Worldle 数据源同构)· 答案=国家。
> 复用地理三兄弟全套(facts.json / CountryFile / CountryShape / ProximityCard / PuzzleCard / 提示梯 / ClampMonth)。
> 唯一新护城河:**自托管的真实国旗 SVG + 国旗配色解剖**。crimson 母题(第五色)。
> 最后更新:2026-07-24 · 状态:方案已定,待 review 后实现

---

## 1. 页面定位
| 项 | 值 |
|---|---|
| URL | `/flagle-answer-today` |
| 核心词 | `flagle answer today`(精确量待用户 SEO 工具核;定性=需求真实、门槛低,同 Tradle/Worldle 一档) |
| answer 簇 | flagle answer、todays flagle answer、flagle today、flagle hint、flagle country today、what is todays flagle answer、how to play flagle |
| bonus 长尾 | flag colours hint、flag lookalikes、past flagle answers |
| 游戏机制 | 国旗被切成 **6 块逐步揭示**,6 次机会猜国家;猜错给**距离 km + 方向箭头 + 邻近度%**;后续 bonus 轮:shape / capital / neighbours / population |
| **freshness** | **无期号**(日期主键);全球同一答案;**本地时区午夜** reset(同 teuteuf 全家) |
| ⚠️ 消歧 | flag 游戏一堆山寨(flagle.org / flagdle / flaggle / flagle-game.com);我们只对齐**权威 flagle.io(teuteuf)**的每日答案;顺带一句区分 |

---

## 2. 竞品短板 = 超越点
- **答案信息页赛道** gameanswer.net:**每天换一个 URL**(`…-july-24-2026`)→ 权重无法累积;提示是裸列表(J 开头 / N 结尾 / 首都 Tokio),**无真实国旗大图、无国旗配色、无国家档案、无像样归档/FAQ/schema**。
- uppolice 类归档:零权重、粗糙。
- **play 类克隆**(flagle.io 官方 / .org / -game.com):只吃 "play flagle" 导航词,**不做答案信息意图**,不是对手。
- **可打空档(全部竞品都缺)**:真实国旗大图 · 国旗配色/元素解剖 · 国家档案 · 国旗易混对照(Chad/Romania…)· 距离方向"怎么用"教学 · 深归档 · schema。

---

## 3. ⭐ Flagle 差异化(护城河)
1. **今日答案国的真实国旗大图**(最大护城河)——**自托管 SVG**(非 emoji;记忆里 emoji 国旗在 Windows Chrome 掉成 ISO 字母),清晰可缩放,与游戏里揭示的正是同一面旗。竞品要么 emoji、要么小图、要么无。
2. **国旗配色 & 元素解剖**——从 SVG 构建时抽取配色 → 色板(hex + 颜色名)+ 一句"这面旗有什么"(如"白底 + 居中红日")。GEO 友好、真帮助识别。symbolism 细节可 seed(手写高价值国,机器抽色兜底)。
3. **国旗易混对照卡**(Flagle 独有痛点)——Chad↔Romania、Indonesia↔Monaco、Ireland↔Côte d'Ivoire、Netherlands↔Luxembourg 等;今日答案若属易混组,高亮对照。GEO 金句 + 真实用。
4. **国家档案卡**(复用 `CountryFile`:大陆/首都/人口/面积/语言/货币/邻国)——对应 Flagle 的 capital/population bonus 轮。
5. **国家轮廓**(复用 `CountryShape`)——对应 Flagle 的 **shape bonus 轮**,Worldle 的轮廓组件原样落位。
6. **相邻国 + 距离/方向教学**(复用 `ProximityCard`)——对应 neighbours bonus + 猜错的方向箭头机制。

> 一句话:Worldle 的护城河是"轮廓",Flagle 的护城河是"国旗";其余国家档案/邻国/轮廓/归档全部白嫖既有组件。

---

## 4. SEO 内容方案(authority-lite · 正文 ≥1500 字 · 核心词密度 1–3% · 段落短 · 多 H2/H3)
- **Meta title**(≤60):`Flagle Answer Today – Hints & Flag ({date}) | HinToday`
- **Meta description**:`Today's Flagle answer and flag for {date}: spoiler-safe hints, the real country flag, its colours, a full country file, neighbours, and how to play.`
- **H1**:`Flagle Answer Today – {Month Day, Year}`(日期,无期号)· `Updated {date}` 时间戳
- **消歧条**:Flagle = guess the country from its **flag**, revealed six tiles at a time(区分一众山寨 flag 游戏)。

| H2 / H3 | 内容 | 字数 |
|---|---|---|
| Today's Flagle Hints & Country | 提示梯 4 层:region → **flag colours** → first letter → 展开答案 | ~120 |
| **Today's Flag** ⭐ | 真实国旗大图 SVG + 一句识别要点 | ~150 |
| **Flag Colours & Features** ⭐ | 色板 swatches + "这面旗有什么"(机器抽色 + 可 seed) | ~180 |
| **Flags It's Easily Confused With** ⭐(条件出现) | 今日答案属易混组时的对照卡 | ~150 |
| Today's Country File ⭐ | CountryFile 档案卡(capital/population bonus) | ~230 |
| Today's Country Shape(bonus round)⭐ | CountryShape 轮廓(shape bonus) | ~150 |
| Neighbouring Countries(bonus round) | ProximityCard 邻国 / 岛国最近国 | ~180 |
| Yesterday's Flagle Answer | 昨日 + 内链 | ~80 |
| When Does the Next Flagle Reset? | 倒计时 + 本地午夜 | ~90 |
| How to Play Flagle(+H3 tile reveal, +H3 distance/direction) | 玩法教学 | ~300 |
| Best Flagle Strategy(+H3 read the flag, +H3 learn signature flags) | 策略 | ~280 |
| Tips to Solve Flagle Faster | 5 条 tips | ~180 |
| Common Flagle Mistakes to Avoid | 含国旗易混、方向箭头、岛国/领地 | ~200 |
| Recent Flagle Answers | PuzzleCard 归档(复用) | ~100 |
| Flagle Answer FAQ(6 条) | flagle≠其它 flag 游戏 / reset / 全球同一 / 距离怎么算 / 有无期号 / 看历史 | ~350 |

- **Schema**:Article + FAQPage + BreadcrumbList(同 Worldle 三段)。
- **GEO(AI 搜索)**:真实国旗 + 抽色配色 + 国家真实统计 + 一句话定义块 + 直答式 FAQ + 作者署名(HinToday Puzzle Desk)+ dateModified 时间戳。
- **内链**:hub `/flagle/`、`/flagle-yesterday`、`/flagle/archive`、首页、横向 `/worldle-answer-today` + `/globle-answer-today`(同为"猜国家"三兄弟内链网)。

---

## 5. UI / 设计方案
- **专属母题 = crimson(第五色)**。现有:Contexto 蓝 / Wordle 绿 / Globle teal / Worldle sky-blue / Tradle violet;Flagle 取 **crimson `#dc2626 → #b91c1c`** hero 渐变(红=最"旗帜"的色,且未被占用;避开 soon 游戏预留的 rose/amber/orange)。games.ts accent 用 `#dc2626`。
- **hero**:crimson 渐变 + eyebrow 渐变下划线 + 双 CTA("Jump to the flag" / "Start with hints"),同 Worldle 版式。
- **facts 四格**:Continent / Flag colours(如 "Red · White")/ Starts with / Difficulty。
- **提示梯 `FlagleHints`**:4 层(region / flag colours / first letter / reveal),复用 GlobleHints/WorldleHints 的 `<details>` 模式,色阶用 crimson 层次。
- **⭐ `FlagImage.astro`(新)**:渲染自托管大图国旗 `<img src="/flags/{iso2}.svg">`,圆角 + 细边 + 阴影 + 入场淡入;下方一句识别要点;`alt` = "Flag of {country}"。
- **⭐ `FlagPalette.astro`(新)**:一行圆点色板(每色 hex 背景 + tooltip/label 颜色名)+ "N colours" 说明。
- **CountryShape**(复用,crimson 描边)+ **CountryFile**(复用)+ **邻国 chip / ProximityCard**(复用,crimson accent)。
- **易混对照卡**:两三面小旗并排 + "别和 X 搞混"一句(数据来自小型易混分组表,见 §6)。
- 倒计时(`Countdown game="Flagle"`)+ 本地午夜说明 + Recent(PuzzleCard accent crimson)+ guide + FAQ(`<details>`)+ byline。
- 响应式(≤680px facts 两列、two-col 单列)/ 深色 / reduced-motion,全部沿用站点变量与既有页样式。

---

## 6. 数据依赖
- **每日答案**:`GET https://cdn-assets.teuteuf.fr/data/flagle/games/{年}/{YYYY-MM-DD}.json` → `{ countryCode }`(大写 ISO2)。明文、无 key、可预取未来、历史约到 2024 上半年(遇 404 自停)。今日 2026-07-24 = JP(Japan)。见 memory [[daily-answer-data-sources]]。
- **国家事实**:复用 `src/data/countries/facts.json`(已含 iso3 / 大洲 / 首都 / 人口 / 面积 / 语言 / 货币 / 邻国 / emoji 旗)。名称/ISO 映射复用地理三兄弟逻辑。
- **⭐ 真实国旗 SVG(新)**:构建时从 `https://raw.githubusercontent.com/lipis/flag-icons/main/flags/4x3/{iso2 小写}.svg` 下载 → 存 `public/flags/{iso2}.svg`(自托管、无运行时外链、跨游戏可复用,顺带日后升级全站 emoji 旗)。缺码兜底 emoji。
- **⭐ 国旗配色(新)**:构建时解析该 SVG 的 `fill`/`stop-color` 去重 → hex 列表 → 最近命名色(小型颜色名表)。⚠️ 抽色无面积权重、可能带入 emblem 细色 → 取前 N + 允许 seed 覆盖高价值国。
- **国家轮廓 SVG**:复用 Worldle 的生成逻辑(mledoze `data/{iso3}.geo.json` → equirectangular 投影 → 归一化 → path)。**建议把这段抽成 `scripts/lib/outline.mjs` 共享**,fetch-worldle 与 fetch-flagle 共用,避免复制。
- **易混分组表(新,小)**:硬编码一张 `LOOKALIKES`(如 `{ TD:['RO'], RO:['TD'], ID:['MC'], … }`),仅十来组,页面条件渲染。
- **内部期号**:同 Globle/Worldle,距 `2022-01-01` 天数(供归档 URL);页面显示日期,不显示期号。

---

## 7. 详细 TODO List
- [ ] `src/lib/flagle.ts`(makePuzzleStore + difficulty + regionLabel + 颜色命名 helper;照抄 worldle.ts)
- [ ] 抽 `scripts/lib/outline.mjs` 共享轮廓生成;fetch-worldle 改为引用(零回归验证)
- [ ] `scripts/fetch-flagle.mjs`:teuteuf JSON → countryCode → facts 组装;确保 `public/flags/{iso2}.svg` 落地;抽色配色;调用共享 outline;写 `src/data/flagle/{N}.json`。`--days` 预取 + `--back` 历史回填(遇 404 自停 + 告警)
- [ ] `FlagImage.astro`(自托管大图国旗 + 识别要点)
- [ ] `FlagPalette.astro`(色板 swatches)
- [ ] `FlagleHints.astro`(4 层梯:region / colours / first letter / reveal,crimson)
- [ ] 易混对照卡(小组件或页面内联 + `LOOKALIKES` 表)
- [ ] 页面五件套:`flagle-answer-today` + `flagle-yesterday` + `flagle/[n]` + `flagle/archive`(用 `ClampMonth`)+ `flagle/`(hub)
- [ ] crimson 母题;PuzzleCard accent `#dc2626`;Countdown 加 Flagle label
- [ ] Article/FAQPage/Breadcrumb schema;内链网;密度自查 1–3%
- [ ] 接线:`games.ts` 加 Flagle(live,icon `flag`,accent `#dc2626`)、`BaseLayout` header 加 Flagle、`daily-update.yml` 接入 `fetch-flagle.mjs --days 3`、workflow name/commit msg 顺手改成通用(不再写死 Contexto)
- [ ] `build` 通过 + 桌面/移动截图验证 + 部署(Cloudflare 自动)

---

## 8. 验收标准
- 正文 ≥1500 字,核心词密度 1–3%,多 H2/H3/H4,段落短。
- **真实国旗大图(自托管 SVG)+ 配色解剖 + 易混对照**落地,竞品全无;shape/邻国/国家档案复用到位。
- 无期号 → 日期 + 时间戳 + 本地午夜说明;顺带区分权威 flagle.io 与山寨 flag 游戏。
- 三段 schema 过 Rich Results;移动端无横向滚动;crimson 与其它四游戏清晰区分。
- Contexto/Worldle 等既有游戏零回归(共享 outline 抽取后重点验)。

---

## 9. 待用户补 / 决策
- **关键词精确 volume/KD**:需用户 Ahrefs/Semrush 跑 `flagle answer today` / `flagle hint` / `flagle today` / `how to play flagle`,回填 §1 需求依据。
- **crimson 定色**:确认 `#dc2626` 或换色(红最"旗帜"但可讨论)。
- **官方期号**:如后续确认 flagle.io 的 `#N` 锚点,可在页面加显期号吃 `flagle 1234` 长尾;当前先按日期(Worldle 已验证可行)。
