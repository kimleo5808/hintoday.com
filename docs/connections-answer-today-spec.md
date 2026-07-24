# 需求文档 · Connections 主力页 `/connections-answer-today`

> 第 7 个游戏 · NYT 官方明文 JSON(同 Wordle 数据源家族)· 答案=4 组×4 词。
> 复用词游戏栈(提示梯/答案揭示/ClampMonth 归档/难度/PuzzleCard 模式)。
> 新写:四色分组网格 ConnectionsGrid + 紫组"陷阱"讲解。indigo 母题(第六色)。
> 是"NYT 词游戏模板"的第一个 —— 抽象成本花在这里,Strands 作紧接的近零成本第二个。
> 最后更新:2026-07-24 · 状态:方案已定,待 review 后实现

---

## 1. 页面定位
| 项 | 值 |
|---|---|
| URL | `/connections-answer-today` |
| 核心词(hint 意图领跑) | **`connections hint` US 5.0M/KD65 + `connections hint today` 1.8M/KD66** —— 最大且 KD 最低的簇,正中我们剧透安全提示梯+紫组讲解的差异化。page H1/meta 以 hint 领跑 |
| 次核心(answer 簇) | `connections answers today` 110K/KD72(复数,主)+ `connections answer today` 18.1K/KD69(单数);**须同时吃单复数**。答 nyt connections answers today 12.1K/KD69、answers to connections today 12.1K/KD75 |
| 问题/长尾(近期可拿) | what is today's connections answer 590/KD66、what are the connections answers today 720/KD62、what is the connections answer today 390/KD58 等;整 answer 簇 US 150K+,hint 簇 7M+,意图=信息型,CPC $0.01 |
| ❌ 不打 | 裸词 `connections` 13.6M/KD88(被 how-to-connect-wifi/airpods 污染,非游戏意图)、`nyt connections` 2.7M/KD94、`connections nyt` KD95(导航词,大媒体锁死) |
| ⚠️ 难度定位 | **KD 65–75,全站最高**(此前游戏 26–45)。头部词被大媒体(Tom's Guide/Mashable/NYT)靠域名权重把持,工具提示"需 ~71 引荐域名"。**定位=高天花板+长周期战略页,非速赢**：近期吃 hint 簇 + 问题/长尾(KD 58–66)+ 每日新鲜度;长期博百万级头部 hint 词(即便第 2–3 页,量级仍巨大)。杠杆=紫组讲解+剧透安全提示梯+秒开,对打大媒体薄页 |
| 游戏机制 | 16 词分成 **4 组各 4 词**,按主题归类;≤4 次错误;难度按颜色 **黄(易)→绿→蓝→紫(难/陷阱)** |
| **freshness** | **有公开期号**(距 2023-06-12 天数+1;⚠️ **不是 JSON 的 `id` 字段**);**午夜 ET** reset;全球同一题 |
| ⚠️ 期号坑 | 官方 `id`(如 1223)≠ 公开期号(#1139);公开期号=`daysSince(2023-06-12)+1`。同 Wordle `id` 乱序坑 |
| 商标 | NYT。同 Wordle 判断:只做 answer/hint 信息页,不做可玩克隆、不搬 NYT logo/branding。大量大媒体在做,先例充分 |

---

## 2. 竞品短板 = 超越点
- **大媒体**(Tom's Guide / Mashable / Word Tips / Parade / PC Guide):黄→紫分级提示 + 答案,但**长引子 + 广告墙 + 部分每天换 URL**(权重不累积),剧透控制粗、无精致网格。
- **专门站**(connectionssolver / wordsrated / tryhardguides / connectionsplus):**有深归档甚至可回放** → 归档本身不再是护城河。它们弱在:UX 杂、剧透一把梭、紫组不讲解、加载慢。
- **可打空档**:真正剧透安全的分层提示 · 与游戏一致的**四色 4×4 网格** · **紫组陷阱讲解**(最卡人的地方,多数站只列词不解释) · 今日难度判读 · 站点秒开 · 多游戏 hub 内链。

---

## 3. ⭐ Connections 差异化(护城河)
1. **四色分组答案网格 `ConnectionsGrid`**(签名视觉)——黄/绿/蓝/紫四行,与游戏内难度编码一致,一眼对应。四色是全行业通用的**功能性难度标记**(所有竞品都用),非 NYT 品牌元素;我方 hero/chrome 用独立 indigo 母题区隔。
2. **紫组"陷阱"讲解** ⭐ —— 紫组通常是同音/藏词/加字母/双关等文字游戏,是最卡人的一组。我们**解释这组为什么这么连**(自动侦测标题里的 wordplay 标记 + 模板文案;高价值题可 seed 手写),竞品多数只列词。
3. **剧透安全提示梯**(对应游戏难度分级):① 今日难度 + 轻推 → ② 四组**主题标题**(黄→紫,不给词)→ ③ 每组一个示例词 → ④ 揭示完整四色网格。
4. **今日难度判读** —— 轻量启发式(紫组标题含 `___`/`+`/HOMOPHONE/HIDDEN/ANAGRAM/SOUNDS 等 wordplay 标记 → 加分;主题抽象度)。标注为估计值(同其它游戏)。
5. **全量归档到 #1**(2023-06-12)—— 用 ClampMonth,月标题 "Connections #lo–#hi Answers (Month Year)"。表内含四组标题,长尾可搜。

---

## 4. SEO 内容方案(authority-lite · 正文 ≥1500 字 · 密度 1–3% · 段落短 · 多 H2/H3)
- **Meta title**(≤60,hint 领跑 + answer):`Connections Hints Today – Answers & Groups #{N} | HinToday`
- **Meta description**:`Today's NYT Connections hints and answers for #{N} ({date}): spoiler-safe group hints, the four colour-coded groups, the tricky purple group explained, and how to play.`
- **H1**:`Connections Hints & Answer Today – #{N} ({Month Day, Year})` · `Updated {date}` 时间戳(自然含 hint(s)/answer 单复数)
- **keywords/正文密度词**:connections hint, connections hints today, connections answer today, connections answers today, nyt connections hints, today's connections answer
- **消歧/权威条**:一句 Connections = 16 词分 4 组(NYT),黄易→紫难。

| H2 / H3 | 内容 | 字数 |
|---|---|---|
| Today's Connections Hints | 提示梯 4 层:难度 → 四组主题 → 每组一词 → 揭示 | ~140 |
| **Today's Connections Groups** ⭐ | ConnectionsGrid 四色网格(剧透,gated) | ~120 |
| **The Purple Group, Explained** ⭐ | 紫组陷阱讲解(为什么这么连) | ~180 |
| Today's Difficulty | 难度判读 + 哪组最坑 | ~120 |
| Yesterday's Connections | 昨日四组 + 内链 | ~90 |
| When Does Connections Reset? | 倒计时 + 午夜 ET | ~90 |
| How to Play Connections(+H3 grouping, +H3 mistakes 规则) | 玩法 | ~300 |
| Best Connections Strategy(+H3 start with purple caution, +H3 overlaps) | 策略 | ~300 |
| Tips to Solve Connections Faster | 5 条 | ~180 |
| Common Connections Mistakes to Avoid | 含 overlap 陷阱、紫组、四错就输 | ~200 |
| Recent Connections Answers | PuzzleCard 归档(复用) | ~100 |
| Connections Answer FAQ(6 条) | reset/期号/全球同一/几次错/紫组/看历史 | ~350 |

- **Schema**:Article + FAQPage + BreadcrumbList。
- **GEO**:四组真实答案 + 直答式 FAQ + 一句话定义块 + 署名 + dateModified。
- **内链**:hub `/connections/`、`/connections-yesterday`、`/connections/archive`、首页、横向 `/wordle-answer-today`(同为 NYT 词游戏)。

---

## 5. UI / 设计方案
- **专属母题 = indigo `#4f46e5 → #4338ca`**(第六 accent 色;前五:蓝/绿/teal/sky/violet/crimson 已占——indigo 与之都区隔)。hero 渐变 + eyebrow 渐变下划线 + 双 CTA。
- **⭐ `ConnectionsGrid.astro`(新)**:4 行(每组一行,4 词 chip),行底色用**通用难度色** 黄 `#f9df6d` / 绿 `#a0c35a` / 蓝 `#b0c4ef` / 紫 `#ba81c5`,行首标组标题 + 颜色名;整块放 `<details>` gated(剧透保护),入场淡入。移动端行内 chip 换行。
- **`ConnectionsHints.astro`(新)**:4 层梯(难度/主题/示例词/揭示网格),indigo 色阶,复用 `<details>` 模式。
- **紫组讲解卡**:紫底描边卡 + 陷阱类型标签(Homophone / Hidden word / +1 letter / Wordplay)。
- **facts 四格**:Puzzle #、Editor、Difficulty、Trickiest = Purple。
- 倒计时(`Countdown game="Connections"`)+ Recent(PuzzleCard accent indigo)+ guide + FAQ + byline。
- 响应式/深色/reduced-motion 同站点。四色行在深色模式下压低明度保证文字对比。

---

## 6. 数据依赖
- **每日答案**:`GET https://www.nytimes.com/svc/connections/v2/{YYYY-MM-DD}.json` → `{id, print_date, editor, categories:[{title, cards:[{content, position}]}]}`。明文、无 key、无验证码(2026-07-24 实测今日 #1139 = id 1223)。`categories` 顺序即难度(0=黄…3=紫);`position` 0–15 是网格乱序位。
- **公开期号**:`puzzleNumber = round((date - 2023-06-12)/1day) + 1`。⚠️ **别用 `id`**。今日 #1139。
- **历史**:全量回填到 **#1 = 2023-06-12**(实测 200)。⚠️ 远期预取受限(未来日期 404,同 Wordle),`--days` 缓冲小、`--back` 全量;当日始终可取。
- **难度/紫组陷阱**:纯从 categories 计算(紫组=index 3 的 title 侦测 wordplay 标记);无需外部词典管道(与 Wordle 不同,答案自带,不用去剧透化)。
- 无需 facts.json / 国家库(纯词游戏)。

---

## 7. 详细 TODO List
- [ ] `src/lib/connections.ts`(store + puzzleNumber 公式 + colour 映射 [yellow/green/blue/purple] + difficulty 启发式 + purpleTrick 侦测)
- [ ] `scripts/fetch-connections.mjs`:NYT JSON → 4 组(level/colour/title/words)→ 写 `src/data/connections/{N}.json`;`--days` 预取(小)+ `--back` 全量回填到 #1;远期 404 非致命自停
- [ ] `ConnectionsGrid.astro`(四色 4×4 网格,gated details)
- [ ] `ConnectionsHints.astro`(4 层提示梯,indigo)
- [ ] 紫组讲解卡(组件或页面内联 + 陷阱类型标签)
- [ ] 页面五件套:`connections-answer-today` + `connections-yesterday` + `connections/[n]` + `connections/archive`(ClampMonth,月标题带 #lo–#hi)+ `connections/`(hub)
- [ ] indigo 母题;PuzzleCard accent `#4f46e5`;Countdown 加 Connections label
- [ ] Article/FAQPage/Breadcrumb schema;内链网;密度自查
- [ ] 接线:`games.ts` 加 Connections(live,category 'Word games',icon `link`/新 glyph,accent `#4f46e5`)、`GameGlyph` 加 connections 图形、`Icon` 按需加、`BaseLayout` header 加 Connections、`daily-update.yml` 接入 `fetch-connections.mjs`(注意远期 404 兜底)+ git add src/data/connections
- [ ] `build` 通过 + 桌面/移动/紫组卡截图验证 + 部署

---

## 8. 验收标准
- 正文 ≥1500 字,密度 1–3%,多 H2/H3/H4,段落短。
- **四色分组网格 + 紫组讲解 + 难度判读**落地,竞品普遍缺紫组解释;归档全量到 #1。
- **期号用公开号(days since 2023-06-12+1),非 `id`**;午夜 ET reset 说明;时间戳。
- 三段 schema 过 Rich Results;移动端无横向滚动;indigo 与其它六游戏清晰区分;四色行深色模式对比达标。
- Wordle 等既有游戏零回归。

---

## 9. 待用户 / 决策
- **关键词精确 volume/KD**:需用户 Ahrefs/Semrush 跑 `connections answer today` / `connections hint today` / `connections hints` 回填 §1。
- **indigo 定色**:确认 `#4f46e5` 或换(需与 Tradle violet `#7c3aed`、Worldle sky、brand blue 区隔)。
- **四色是否照用**:建议照用通用 黄/绿/蓝/紫 难度色(功能性、全竞品通用、与游戏一致),hero 用独立 indigo 区隔品牌。若你担心 NYT 观感,可改用自有四色梯度——但会牺牲"与游戏一致"的识别度。
- **Strands 跟进**:确认 Connections 打法可行后,Strands 用同 NYT-JSON 模板近零成本跟上(themeWords + spangram,已实测端点可用)。
