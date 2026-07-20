# 需求文档 · Worldle 主力页 `/worldle-answer-today`

> 地理三兄弟收官(Tradle✅/Globle✅/Worldle)。复用国家模板/CountryFile/PuzzleCard/提示梯子;
> 新写:轮廓 SVG 生成 + Worldle adapter(明文 JSON,无解密)+ violet 母题。
> 最后更新:2026-07-20 · 状态:方案已定,待实现

---

## 1. 页面定位
| 项 | 值 |
|---|---|
| URL | `/worldle-answer-today` |
| 核心词 | `worldle answer today`(US 1.9K / KD 45) |
| answer 簇 | todays worldle answer、worldle country answer today、what is todays worldle answer、how to play worldle(~3.6K) |
| 游戏机制 | 看国家**轮廓 silhouette** 猜国家;猜错给距离(km)+方向箭头+邻近度% |
| **freshness** | 无期号(日期主键);全球同一答案;**本地时区午夜** reset |
| 加分轮 | Neighbors / Capital / Flag / Population(可覆盖 bonus 长尾) |
| ⚠️ 消歧 | worldle(猜国家轮廓)≠ wordle(猜单词),页面显式区分,拦截混淆流量 |

## 2. 竞品短板 = 超越点(全部 5 家缺)
- **真实轮廓图**(全部占位/错图)· 国家档案 · FAQ+schema · 距离方向"怎么用"教学 · 时区正确性 · 可信深归档(官方存档付费)。

## 3. ⭐ Worldle 差异化(替代 Globle 的邻近度卡)
1. **今日答案国真实轮廓 SVG**(最大护城河,竞品全无)——自渲染,和游戏里形状一致,一眼确认。
2. **国家档案卡**(复用 `CountryFile`:大陆/首都/人口/面积/语言/货币/邻国)。
3. **相邻国板块**(对应官方 Neighbors bonus 轮;岛国讲最近国家)。
4. **距离+方向教学**(把玩法讲透:猜 X → 距答案 Y km、箭头指向 → 怎么逼近)。
5. **本地时区正确性**(文案 + 按访客本地日期取答案说明)。

## 4. SEO 内容方案(authority-lite · 1500+ 字 · 密度 1–3%)
- **Meta title**(≤60):`Worldle Answer Today – Hints & Country ({date}) | HinToday`
- **H1**:`Worldle Answer Today – {Month Day, Year}`(日期,无期号)· `Updated {date}` 时间戳
- **消歧条**:Worldle = guess the country from its outline (not Wordle the word game).

| H2 / H3 | 内容 | 字数 |
|---|---|---|
| Today's Worldle Hints (spoiler-safe) | 3 层:region → capital → first letter,点击展开 | ~110 |
| Today's Worldle Answer ({date}) | 剧透保护 + 揭示 | ~90 |
| **Today's Country Outline** ⭐ | 真实轮廓 SVG + 识别要点一句话 | ~180 |
| **Today's Country File** ⭐ | CountryFile 档案卡 | ~250 |
| Neighbouring Countries (bonus round) ⭐ | 邻国 + bonus 说明 | ~200 |
| Yesterday's Worldle Answer | 昨日 + 内链 | ~80 |
| How to Play Worldle(+H3 距离/方向/邻近度%) | 玩法教学 | ~300 |
| Best Worldle Strategy ⭐ | 用方向箭头逼近 + 起手国 | ~280 |
| When Does the Next Worldle Reset? | 倒计时 + 本地午夜 | ~90 |
| Recent Worldle Answers | PuzzleCard 归档(复用) | ~100 |
| FAQ(6 条,含 Worldle≠Wordle / reset / 全球同一 / 距离怎么算) | | ~350 |

- **Schema**:Article + FAQPage + BreadcrumbList
- **GEO**:轮廓 SVG + 国家档案真实统计、一句话定义块、直答式 FAQ、作者署名+时间戳
- **内链**:hub `/worldle/`、`/worldle-yesterday`、`/worldle/archive`、首页、横向 globle/tradle

## 5. UI / 设计方案
- **专属母题 = violet**(四游戏:Contexto 蓝 / Tradle teal / Globle orange / **Worldle violet**)。hero 渐变 `#7c3aed → #6d28d9`;signature 用 violet 渐变线条(呼应"轮廓线")。
- **提示梯子**:3 层(region/capital/first letter),复用 GlobleHints 模式,色阶用 violet 层次。
- **⭐ CountryShape 组件**:`<svg viewBox><path/></svg>` 渲染真实轮廓,violet 描边/浅填充;入场淡入。轮廓下一句识别要点。
- **CountryFile**(复用)+ **邻国 chip**(复用 ProximityCard 或简化 neighbours chip)。
- **facts**:Continent / First letter / Capital / Difficulty。
- 倒计时 + 本地午夜说明 + Recent(PuzzleCard,accent violet)+ guide + FAQ + byline。
- 响应式/深色/reduced-motion 同站点。

## 6. 数据依赖
- **每日答案**:`GET https://cdn-assets.teuteuf.fr/data/worldle/games/{年}/{YYYY-MM-DD}.json` → `countryCode`(大写 ISO2)。明文,排到年底,无解密(见 memory [[daily-answer-data-sources]])。今日 = YT(Mayotte)。
- **轮廓 SVG**:`https://raw.githubusercontent.com/mledoze/countries/master/data/{iso3}.geo.json` → MultiPolygon 经纬度 → 构建时投影(equirectangular:x=lng, y=−lat)+ 归一化 bounding box → SVG path + viewBox,存进数据 JSON(零运行时依赖)。⚠️ 大国 geo.json 较大(简化:抽稀点/只取外环)。
- **国家事实**:复用 `facts.json`(已含大陆/首都/人口/面积/语言/货币/邻国/旗帜/iso3)。
- **内部期号**:同 Globle,距 2022-01-01 天数(供归档 URL);页面显示日期。

## 7. 详细 TODO List
- [ ] `src/lib/worldle.ts`(store + difficulty + regionLabel)
- [ ] `scripts/fetch-worldle.mjs`:拉 teuteuf JSON 得 countryCode → facts 组装 + 抓 mledoze geo.json 生成轮廓 SVG path/viewBox → 写 `src/data/worldle/{N}.json`。--days 预取 + --back 历史(历史日期 JSON 也可取)
- [ ] 轮廓生成逻辑:MultiPolygon → 投影 → 归一化 → path(每 polygon 一 subpath);点抽稀控制体积
- [ ] `CountryShape.astro`(SVG 轮廓渲染)
- [ ] Worldle 提示梯子(3 层,复用/改 GlobleHints)
- [ ] 页面:`worldle-answer-today` + yesterday / [n] / archive / hub(复用配套页模式)
- [ ] violet 母题;PuzzleCard accent violet
- [ ] Article/FAQPage/Breadcrumb schema;内链;密度自查
- [ ] daily-update.yml 接入 fetch-worldle;首页 games.ts 点亮 Worldle;header 加 Worldle
- [ ] build + 截图验证 + 部署

## 8. 验收标准
- 正文 ≥1500 字,密度 1–3%,多 H2/H3/H4。
- **真实轮廓 SVG**(和游戏形状一致)+ 国家档案 + 邻国 落地,竞品全无。
- 无期号 → 日期 + 时间戳 + 本地午夜说明;显式 Worldle≠Wordle 消歧。
- 三段 schema 过 Rich Results;移动端无横向滚动;violet 与其它三游戏清晰区分。
