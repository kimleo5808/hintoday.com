# 需求文档 · Wordle 主力页 `/wordle-answer-today`

> 第五个游戏,回归词类(与 Contexto 同族,复用其词典 hint 管道)。数据源全站最简单(NYT 官方明文 API)。
> 新写:letter-reveal 逐字母揭示 + 词档案 + 计算型难度分 + 全量历史回填(2021 至今 1859 期)。
> 最后更新:2026-07-22 · 状态:方案已定,待 review

---

## 1. 页面定位
| 项 | 值 |
|---|---|
| URL | `/wordle-answer-today` |
| 核心词 | `wordle answer today` / `today's wordle`(簇量级全站最大,远超 Contexto ~20K;头词 KD 极高,大媒体红海——量级未用付费工具精确验证) |
| answer 簇 | todays wordle answer、wordle hint today、wordle #N answer(每日新长尾)、past wordle answers / wordle archive、wordle yesterday、best wordle starting words |
| 游戏机制 | 6 次机会猜 5 字母词;每次反馈字母对/错/位置错 |
| **期号** | **有期号 = NYT API `days_since_launch`**(今日 #1859);⚠️ API 的 `id` 字段乱序不可用 |
| freshness | 全球同一答案;**本地时区午夜** reset(同 Worldle) |
| ⚠️ 消歧 | Wordle(猜单词)≠ Worldle(猜国家轮廓)——**双向**:本页 + 已上线的 Worldle 页互挂消歧条互链 |

## 2. SERP 格局与切入策略(2026-07-22 实测)
- 首页被大媒体占据:Tom's Guide、TechRadar、Parade、TheGamer、PC Guide、Insider Gaming……但 **Word Tips(工具站)、Puzzlesbay、ValoSettings 等中小站也在前 10** → 非纯 DR 游戏,新站有缝。
- **切入顺序**:① `wordle #N answer` 期号长尾(每天新词,竞争窗口短)② `past wordle answers` / archive(全量归档是硬资产)③ `wordle yesterday` ④ 头词靠日积月累的 freshness + 点击信号后期收割。
- **商标风险(已核实)**:NYT 的 DMCA/律师函全部针对**可玩克隆**(Wordle Archive 可玩版、GitHub 克隆代码)和绿黄灰方块 trade dress;对纯 answer/hints 编辑页(Tom's Guide 到无数小站)2022 年至今零动作,NYT 官方声明"不反对不侵犯商标和玩法版权的内容"。防线:不做可玩克隆、**不复刻绿/黄/灰反馈方块格与键盘**、页脚商标归属声明("Wordle is a trademark of The New York Times. HinToday is not affiliated…")、正文 nominative use。

## 3. 竞品短板 = 超越点
| 竞品 | 强 | 弱(我们的机会) |
|---|---|---|
| Tom's Guide 等大媒体 | DR + 常青 URL | 会员墙/广告重、答案埋得深、无结构化数据 |
| Word Tips(最强直接竞品) | 3 层提示+瓷砖揭示+难度分+历史折叠表+FAQ,2500-3000 字 | **无 schema**、历史表折叠不可搜、同链接重复 5+ 次、策略段冗长 |
| Puzzlesbay(低权重也排进) | 30 天历史表、按钮揭示 | 内容薄、无词义深度、表格移动端差 |
- 全场共同缺口:**结构化数据(0 家)**、**词的深度解释(词源/用法/为什么难)**、**透明难度方法论**、**可浏览的全量逐期归档页**。

## 4. ⭐ Wordle 差异化
1. **Letter-reveal 逐字母揭示条**:5 个字母槽,点一次亮一格——介于提示和全答案之间的"半剧透"中间态(Word Tips 有类似但配色蹭 NYT;我们用自家 green 描边样式,规避 trade dress)。
2. **Word File 词档案**:词性、释义、**词源**、例句、发音——揭示后从"是什么词"到"为什么是这个词"(竞品全无深度)。
3. **计算型难度分 + 方法论**:字母罕见度(Scrabble 频率)+ 重复字母 + 词频 → x/10,附一句"为什么难"(重复字母?冷僻字母?英式词?)。Word Tips 有分但黑箱。
4. **全量历史回填**:NYT API 历史全开(#0 = 2021-06-19 "cigar"),回填全部 ~1860 期 → 逐期 `[n]` 页 + archive,吃掉全部期号长尾;竞品只有折叠表无逐期页。
5. **双向消歧**:与站内 Worldle 页互挂消歧条,把两个方向的混淆流量都接住(全网只有我们两页都有)。

## 5. SEO 内容方案(authority-lite · 1700+ 字 · 密度 1–3%)
- **Meta title**(≤60):`Wordle Answer Today #{N} – Hints & Solution | HinToday`
- **H1**:`Wordle Answer Today #{N}` · eyebrow 带日期 · `Updated {date}` 时间戳
- **facts 条**(spoiler-safe):Part of speech / Vowels / Starts with / Difficulty x/10

| H2 / H3 | 内容 | 字数 |
|---|---|---|
| Today's Wordle Hints (#N) | 4 层:category → vowels & repeats → first letter → masked nudge | ~120 |
| Today's Wordle Answer ({date}) | 剧透保护 + **letter-reveal** + 全词揭示 | ~100 |
| **Today's Word, Explained** ⭐ | Word File:释义/词源/例句/发音 | ~250 |
| **How Hard Is Today's Wordle?** ⭐ | 难度分 + 透明方法论 + 为什么难 | ~180 |
| Yesterday's Wordle Answer | 昨日 + 内链 `/wordle-yesterday` | ~80 |
| How to Play Wordle(+H3 反馈规则/hard mode) | 玩法教学 | ~250 |
| **Best Wordle Starting Words & Strategy** ⭐ | 起手词(CRANE/SLATE 等+依据)+ 二手词策略 | ~300 |
| When Does Wordle Reset? | 倒计时 + 本地午夜 | ~90 |
| Recent Wordle Answers | PuzzleCard 归档(复用,green accent) | ~100 |
| FAQ(7 条:今日答案直答/Wordle≠Worldle/全球同一?/reset 时间/hard mode/谁出题(NYT · 编辑 Tracy Bennett)/历史归档在哪) | | ~400 |

- **Schema**:Article + FAQPage + BreadcrumbList(竞品 0 家有 → 直接差异化)
- **GEO**:一句话直答块(#N + 日期 + 答案)、难度統計可引用、FAQ 直答式、时间戳 + 数据来源署名(answers sourced from the official NYT puzzle)
- **内链**:hub `/wordle/`、yesterday、archive、首页;横向 contexto(同族词类)+ worldle(消歧)

## 6. UI / 设计方案
- **专属母题 = green**(五游戏:Contexto 蓝 / Tradle teal / Globle orange / Worldle violet / **Wordle green `#16a34a`**,games.ts 已预留)。hero 渐变 `#16a34a → #15803d`;⚠️ 只用单色 green 语言,**禁止绿+黄+灰方块组合、禁止仿 NYT 键盘/网格**。
- **提示梯子**:4 层复用 Contexto `HintLadder` 模式,green 色阶(浅→深)。
- **⭐ LetterReveal 组件**:5 个字母槽(描边卡片,非实心方块),逐格点亮;`<details>`/纯 CSS 优先,答案仍在 HTML 源码中(爬虫可读,同站规矩);reduced-motion 降级直显。
- **Word File 卡**:词性 chip + 释义 + 词源段 + 例句引用块(样式对齐 CountryFile 的档案感)。
- **难度卡**:x/10 + 分解条(字母罕见度/重复/词频三小条),复用 FigDifficulty 的视觉语言。
- 倒计时(per-game label)+ Recent(PuzzleCard green)+ FAQ + byline;响应式/深色/reduced-motion 同站点。

## 7. 数据依赖
- **每日答案**:`GET https://www.nytimes.com/svc/wordle/v2/{YYYY-MM-DD}.json` → `{solution, print_date, days_since_launch, editor}`。明文、无 key;**历史全量**(2021-06-19 起)+ **未来 ≥30 天**可预取(实测 8-21 可取,年底 404)。期号 = `days_since_launch`。已实测通过(2026-07-22:#1859 = LORRY)。
- **提示构建**:**复用 Contexto 的免费词典 API 管道**(partOfSpeech/theme/nudge + 防剧透遮罩逻辑直接搬)。词源:词典 API 的 origin 字段,缺失则降级不显示。
- **难度分**:纯本地计算(字母频率表 + 重复检测 + 常用词表),零外部依赖。
- **回填**:`--back` 全量 ~1860 期;词典 API 限速 → 分批跑,失败降级(只有答案无深度提示也可出页)。

## 8. 详细 TODO List
- [ ] `src/lib/wordle.ts`(makePuzzleStore 复用 + difficulty 计算)
- [ ] `scripts/fetch-wordle.mjs`:NYT API → 词典 hints(搬 contexto 遮罩逻辑)→ 难度分 → `src/data/wordle/{N}.json`;--days 3 预取 + --back 全量回填(分批)
- [ ] `LetterReveal.astro`(5 槽逐格揭示,规避 trade dress)
- [ ] `WordleHints.astro`(4 层 green 梯子 + LetterReveal + 答案揭示)
- [ ] Word File 卡(可并入页面或独立组件)+ 难度卡
- [ ] 页面五件套:`wordle-answer-today` + yesterday / `[n]`(~1860 页)/ archive(按年分组)/ hub
- [ ] green 母题;PuzzleCard accent green;Countdown per-game label
- [ ] Article/FAQPage/Breadcrumb schema;页脚 NYT 商标声明;密度自查
- [ ] **Worldle 页消歧条加反向链接到本页**(双向消歧闭环)
- [ ] daily-update.yml 接入 fetch-wordle;首页 games.ts Wordle → live;header 加 Wordle
- [ ] build + 截图验证 + 部署
- 遗留决定(顺带):Wordle 上线后首页只剩 TimeGuessr/Framed/Costcodle 三张 soon 卡,是否撤掉待用户定(2026-07-20 搁置项)。

## 9. 验收标准
- 正文 ≥1700 字,密度 1–3%,多 H2/H3/H4;三段 schema 过 Rich Results。
- **LetterReveal + Word File + 难度方法论 + 全量逐期归档**落地,四项竞品全无。
- 页面无任何绿黄灰方块格/键盘仿制;页脚含 NYT 商标声明。
- 期号 = days_since_launch(与 NYT 站内一致);移动端无横向滚动;green 与其它四游戏清晰区分。
