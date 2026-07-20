# 需求文档 · Tradle 主力页 `/tradle-answer-today`

> 第一批扩展(地理三兄弟)的**第一个页面**,也是**多游戏模板的开路者**。
> 目标:做出明显高于现有所有竞品的 skyscraper 每日答案页。
> 最后更新:2026-07-20 · 状态:方案已定,待开工

---

## 1. 页面定位

| 项 | 值 |
|---|---|
| URL | `/tradle-answer-today`(稳定 URL,每日刷新,对齐 `/contexto-answer-today`) |
| 核心关键词 | `tradle answer today`(US 170 / KD 5,极易排) |
| answer 簇 | today's tradle answer(20)、tradle hint、what is today's tradle、how to play tradle |
| 搜索意图 | 信息型(找当天答案+提示),**非导航**(玩游戏走 tradle.net/oec.world) |
| 游戏机制 | Tradle:看一个国家的**出口结构 treemap** 猜国家,附距离+方向反馈 |
| 排名主力 | 是。整个 Tradle 子站的钱页 |

**战略判断:** 该词几乎"半无人区"——唯一像样竞品 Puzzlesbay 内容中等、无归档、无 schema、且**浪费了出口结构这一核心资产**。用一个补齐标配 + 叠加"真实出口可视化"的单页即可超越。

---

## 2. 竞品调研摘要(5 页拆解 · 2026-07-20)

### 谁在排名
- **直接竞品**:`puzzlesbay.com/tradle-answer-today/`(~2100 字,唯一像样的答案页,几乎垄断该词)。
- **荒废竞品**:`tradle.net/posts/past-tradle-answers/`(归档停在 2023-05);tryhardguides 只剩 2022 老页、无 current hub。
- **品类标杆**(参照):word.tips/todays-contexto-answer(交互揭示+问答式 H2+E-E-A-T)、tryhardguides contexto(完整 1400 期归档)、ggrecon globle(干净 3 级提示+署名)。

### 品类标配(12 项,必须有)
命中词 H1 → 剧透保护 → 3 级提示(猜国家固定:**地区→首字母→首都**)→ 今日答案+期号+日期 → 昨日答案 → how to play → tips → 归档 → 问答式 H2/FAQ → 作者署名+更新时间 → 横向内链 → 广告位。

### 竞品通病 = 我们的超越点
1. **归档无人做好**(Puzzlesbay 只有"昨天",官方归档荒废)→ 做完整、每日自动累加、带出口标签的往期归档。
2. **5 个页面全部无 schema** → 加 FAQPage + Article schema,几乎零竞争拿 rich result + GEO 引用。
3. **提示浅、无策略增值** → 加"Best first guesses"+ Tradle 独有的 export 提示层。
4. **无 E-E-A-T** → 作者署名 + 精确 Last-updated 时间戳。
5. **无倒计时** → next-reset UTC 倒计时组件。

### ⭐ Tradle 独有护城河(竞品全浪费)
Tradle 谜面是"出口结构 treemap"——别的游戏没有的维度:
1. **当天答案国的真实出口结构可视化**(竞品只放通用示意图)。
2. **"为什么是这个国家"的经济地理解读**(用出口反推,天然可读、可被 AI 引用)。
3. **出口维度的第 4 级提示**(Top export hint)。
4. **归档带经济标签**(Qatar→石油天然气)。
5. **常青支柱页** `/tradle/how-to-read-export-treemap`,把每日流量沉淀为主题权威。

---

## 3. SEO 内容方案(backlinko authority-lite · 目标 1500–2000 字)

> 采用**用户指定的 1500+ 字**(非 backlinko 默认 3500),对 KD5 小词更合适、密度更高。
> 交付文案默认英文;核心词 `tradle answer today` 及变体在 H1/首段/答案 H2/FAQ/meta 自然分布,**密度 1–3%**。

### Above-the-fold
- **Meta title**(≤60):`Tradle Answer Today – Hints & Country #{N} | HinToday`
- **Meta description**(≤155):`Today's Tradle answer and country for {date} (#{N}) — spoiler-safe hints, the real export breakdown, past answers, and a reset countdown.`
- **H1**:`Tradle Answer Today #{N}`
- **副标**:`Spoiler-safe hints first, then today's country — plus the real export breakdown that explains why.`
- **Facts strip**(4 卡):Region · First letter · Capital · Difficulty

### 正文 H2/H3/H4 大纲(带字数预算)

| 层级 | 标题 | 内容方向 | 字数 |
|---|---|---|---|
| H2 | Today's Tradle Hints (spoiler-safe) | 提示梯子引导语 | ~120 |
| ├ H3 | Hint 1 — Region / continent | 分层揭示 | 动态 |
| ├ H3 | Hint 2 — First letter | | 动态 |
| ├ H3 | Hint 3 — Capital city | | 动态 |
| └ H3 | **Hint 4 — Top export**(Tradle 独有) | | 动态 |
| H2 | Today's Tradle Answer (#{N}, {date}) | 剧透保护 + 揭示 | ~100 |
| H2 | **Today's Export Breakdown — Why It's {Country}** ⭐ | 真实出口占比 | ~300 |
| ├ H3 | Main exports today | treemap 数据解读 | — |
| ├ H3 | Top trade partners | | — |
| └ H4 | How the treemap points to the answer | 经济地理推理 | — |
| H2 | Yesterday's Tradle Answer (#{N-1}) | 昨日 + 内链 | ~80 |
| H2 | How to Play Tradle | 玩法 | ~250 |
| ├ H3 | Reading the export treemap | | — |
| └ H3 | Distance & direction feedback | | — |
| H2 | How to Read Exports to Guess the Country ⭐ | 策略增值 | ~350 |
| ├ H3 | Signature exports (cocoa→West Africa, crude→Gulf) | | — |
| └ H3 | Best first guesses for Tradle | | — |
| H2 | When Does the Next Tradle Reset? | 倒计时组件 | ~80 |
| H2 | Recent Tradle Answers | 归档(带出口标签)⭐ | ~120 |
| H2 | Frequently Asked Questions | 6 Q(见下) | ~350 |
| — | Author bio + related games | E-E-A-T + 横向内链 | — |

### FAQ(6 条,覆盖 backlinko 六原型)
1. What is today's Tradle answer (#{N})?
2. How do I get a Tradle hint without spoiling the country?
3. What was yesterday's Tradle answer?
4. When does the next Tradle puzzle reset?
5. How do you read the Tradle export treemap?
6. Can I play past Tradle puzzles?

### Schema(3 段 JSON-LD)
- **Article**(headline/datePublished/**dateModified** 驱动 freshness/publisher)
- **FAQPage**(由上面 6 条生成 —— 竞品全无,rich result 机会)
- **BreadcrumbList**(Home › Tradle › Answer Today)

### 内链(≥6)
| 目标 | 锚文本 | 位置 |
|---|---|---|
| `/tradle/`(hub) | How to play Tradle | How to Play 段 |
| `/tradle-yesterday` | Yesterday's Tradle answer (#{N-1}) | Yesterday 段 |
| `/tradle/archive` | Browse the full Tradle answer archive | Recent 段 |
| `/tradle/how-to-read-export-treemap`(支柱页) | reading an export treemap | 策略段 |
| `/`(首页) | all daily puzzle answers | 面包屑/footer |
| `/contexto-answer-today`(横向) | Contexto answer today | related games |

### GEO 信号清单
- [x] 真实出口统计带来源(OEC / Observatory of Economic Complexity)
- [x] 一句话定义块:*"Tradle is a daily game where you guess a country from its export treemap."*
- [x] FAQ 直答式(Q→A)
- [x] 作者署名 + 精确 Last-updated 时间戳
- [x] Article + FAQPage schema

---

## 4. UI / 设计方案(frontend-design)

### 设计定位
延续站点 **"Apple/Google clean premium"**(白底、Roboto、软阴影、卡片、dotted-grid 背景、frosted sticky header),但为 Tradle 换一套**"经济地理"皮肤**,与 Contexto 页同骨架、不同气质。

### 关键设计决策:专属视觉母题
- Contexto 的招牌是 **proximity-spectrum**(绿→黄→红光谱 = 语义接近度)。**Tradle 不能沿用**(语义错位)。
- **Tradle 母题 = Export-category ribbon**:借用 OEC treemap 的品类多色(矿产/机械/纺织/化工/农产…)做成一条彩色色块带,替换 proximity ribbon,用于 eyebrow 下划线、hero 底纹、分区 divider。这是 Tradle 的视觉签名。
- **主题色**:hero 渐变改用 **teal → deep blue**(地球/海洋/世界感),与 Contexto 的亮蓝区分又同族。新增 CSS 变量 `--tr-hero-1/--tr-hero-2`,不污染全局 token。

### 逐板块设计
1. **Hero**:teal→deep-blue 渐变卡,eyebrow `TRADLE · #{N} · {date}`(下划线用 export ribbon),H1 + 副标 + 双 CTA(Jump to answer / Start with hints),沿用 `ht-fade-up` 交错入场。
2. **Facts strip**:4 张卡(Region 🌍 / First letter / Capital ★ / Difficulty),图标换地理向。
3. **提示梯子**:`<details>` 折叠 + 剧透保护隔断,4 级,每级配小图标 + 沿 export ribbon 的色阶递进。
4. **⭐ Export Breakdown(英雄板块 · 页面记忆点)**:
   - 纯 CSS **treemap**——按出口占比大小排列的彩色矩形块,每块「商品名 + %」,配色用 OEC 品类色;色块用 `ht-bar-in` 交错 scaleX 入场。
   - 下方 **trade-partner chips**;右侧/下方 **"Why it's {country}"** 解读卡。
   - 这是竞品全无的差异化视觉焦点。
5. **倒计时**:复用现有 `Countdown.astro`(UTC next reset)。
6. **归档卡**:列表卡,每期附**出口标签**(如 `⛽ Oil & Gas`),既内容深又是内链锚点。
7. **Guide 长文**:H2/H3/H4 分区,配 export-ribbon divider,短段落 + 图标列表。
8. **FAQ**:`<details>` 折叠(同 Contexto 的 `＋/－` 交互)。
9. **E-E-A-T 块**:页脚作者署名 + `Last updated {datetime}`(Contexto 页也建议回填)。

### 响应式 / 深色 / 无障碍
- 断点 680px:facts 2 列、treemap 单列堆叠、卡片网格塌单列(同 Contexto)。
- 深色模式:复用全局 tokens;treemap 品类色在深色下降饱和度。
- 遵守 `prefers-reduced-motion`;`<details>` 原生可访问;色块带文字标签(不靠颜色单独传意)。

---

## 5. 数据依赖

- **Tradle 每日答案**:`GET https://games.oec.world/en/tradle/data.new.csv` → 查日期得国家码(见 memory `daily-answer-data-sources`)。
- **国家事实库**(三兄弟共用,一次性建):名称/大洲/地区/首字母/首都/相邻国/旗帜 emoji。
- **出口结构数据**(Tradle 独有)✅ **已实测确认 —— 自渲染,不用 embed**(OEC embed 当前 502,不可靠):
  - 免费、无 key 的 OEC Tesseract API:`https://api-v2.oec.world/tesseract/data.jsonrecords`
  - **商品构成**:`?cube=trade_i_baci_a_92&drilldowns=HS4,Year&measures=Trade+Value&include=Exporter+Country:{oecId};Year:{最新年}&sort=Trade+Value.desc` → `HS4` 字段即人类可读英文商品名(Cars / Refined Petroleum),**占比自算**(该行 ÷ 该国全部商品合计,分母用全部而非 Top N)。
  - **贸易伙伴**:同端点,`HS4` 换成 `Importer+Country`。
  - **国家映射**:OEC id = 2 位大洲前缀 + ISO3 小写(西班牙 `euesp`)。用 `.../tesseract/members?cube=trade_i_baci_a_92&level=Exporter+Country&format=jsonrecords` 拉全表,一次性生成 `ISO2 → OEC id` 静态映射存仓库;对 Tradle 全部答案国跑一遍核对边界代码(科索沃/台湾等)。
  - **时效**:最新数据 2024(滞后约 1.5 年,正常)。答案国固定 → 出口结构无需每日变,按答案国查一次并**缓存进仓库**,页面标注"数据年份 2024(来源 OEC / BACI)"。
  - 风险:第三方无 SLA;缓存兜底,`api-v2` 有迁移史,断供时显示上次缓存。

---

## 6. 详细 TODO List

### A. 前置基建(仅第一个游戏需要,后续 Globle/Worldle 复用)
- [ ] 从 `src/lib/contexto.ts` 抽出通用数据层 `src/lib/puzzle.ts`(按 game 加载 JSON / today / yesterday / archive / 日期格式化 / _today 指针)
- [ ] **让已上线的 Contexto 迁移到新数据层并验证零回归**(先不碰视觉,只换数据层,本地 build + 线上比对)
- [ ] 建国家事实库 `src/data/countries/`(名称/大洲/地区/首字母/首都/相邻国/旗帜),来源用 teuteuf `countries.json` + 一份静态国家事实快照
- [ ] 建国家类"提示生成"逻辑(地区/首字母/首都/top-export → 分层提示,含反剧透护栏)
- [ ] `scripts/fetch-daily.mjs` 抽象为「通用主流程 + 每游戏 adapter」

### B. 数据(本页面前置)
- [x] ✅ **OEC 出口数据获取方式已确认** —— 自渲染(结构化 Tesseract API),非 embed(详见第 5 节)
- [ ] 生成 `ISO2 → OEC country id` 静态映射表(拉 members 全表 + ISO2→ISO3),对 Tradle 答案国核对边界代码(科索沃/台湾等)
- [ ] Tradle adapter:CSV 得国家码 → 查 OEC 商品构成 + 贸易伙伴 → 算占比取 Top N → 组装 hints + 出口数据 → 写 `src/data/tradle/{N}.json` 缓存进仓库
- [ ] 定义 Tradle 数据 schema(puzzleNumber / date / answer(国家)/ hints / exports[] / tradePartners[] / dataYear / updatedAt)
- [ ] 抓最近若干天 + 预取未来数天数据,落库

### C. 页面构建
- [ ] 新建 `src/pages/tradle-answer-today.astro`(复用 BaseLayout + 通用外壳 + 国家提示模块)
- [ ] 提示梯子 4 级(复用/扩展 `HintLadder`,加 export 层 + 剧透保护)
- [ ] **Export Breakdown 组件**(纯 CSS treemap + trade partners + "why it's X" 解读)⭐
- [ ] Facts strip / 倒计时(复用 Countdown)/ 归档卡(带出口标签)/ 昨日卡
- [ ] Guide 长文 8 个 H2(按第 3 节大纲写 1500+ 字,短段落 + 多 H3/H4)
- [ ] FAQ 6 条(`<details>`)+ 作者署名/Last-updated 块

### D. SEO / 结构化
- [ ] Meta title/description(模板化,含 {N}{date})
- [ ] Article + FAQPage + BreadcrumbList 三段 JSON-LD
- [ ] 内链 ≥6(按第 3 节内链表)
- [ ] 核心词密度自查 1–3%,H1/首段/答案 H2/FAQ 命中
- [ ] 加入 sitemap(仅 ≤ today 的期号)

### E. UI 落地
- [ ] Tradle 主题 token(`--tr-hero-1/2`、export-category 色板),scoped 不污染全局
- [ ] Export-ribbon 母题(eyebrow 下划线 / hero 底纹 / divider)
- [ ] 交错入场动画(`ht-fade-up` / `ht-bar-in` treemap 色块)
- [ ] 响应式(680px)+ 深色模式 + reduced-motion 自查

### F. 上线验证
- [ ] 本地 `npm run build` + `preview` 逐项核对(答案/提示/出口图/归档/FAQ/schema)
- [ ] Google Rich Results Test 校验 FAQPage/Article schema
- [ ] daily workflow 接入 Tradle(遍历 live 游戏)
- [ ] 首页 `games.ts` 把 Tradle 翻成 `status: 'live'`
- [ ] 部署后线上核对 + 移动端实机检查

### G. 收尾(可选,增益)
- [ ] 常青支柱页 `/tradle/how-to-read-export-treemap`(导权重)
- [ ] 把 E-E-A-T 署名/Last-updated 回填 Contexto 页

---

## 7. 验收标准
- 正文 ≥ 1500 字,核心词密度 1–3%,多 H2/H3/H4、段落短。
- 12 项品类标配齐全 + 5 个超越点全部落地。
- Export Breakdown 展示**当天答案国的真实出口数据**(非通用示意图)。
- 三段 schema 通过 Rich Results Test。
- Lighthouse 性能/SEO ≥ 现有 Contexto 页水平;移动端无横向滚动。
- 与 Contexto 页同骨架、Tradle 专属母题清晰可辨。
