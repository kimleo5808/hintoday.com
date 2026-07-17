# Phase 1 剩余页面规格 —— Hints / Yesterday / 归档 / Hub / 首页

> 承接 `phase1-contexto-spec.md`(Today 答案页)。本文件覆盖 Phase 1 其余 5 类页面。
> 所有页面复用同一套数据(`data/contexto/{N}.json` + `_today.json`)与同一套组件。
> 只描述结构/内容/SEO/内链,不含代码。

---

## 0. 先解决全局问题:重复内容(Duplicate Content)

主力页 / Yesterday / 归档 三类页面内容有重叠(都围绕某一期的提示与答案)。用 **canonical + 内容差异化 + 目标词分工** 避免自我竞争。

> **架构 = B(多游戏聚合站)+ 合并**:根目录 `/` 是枢纽(不是 contexto 页);**提示与答案合并在同一个主力页**,不再有独立 Hints 页。

| 页面 | URL | 主关键词 | canonical 指向 | 内容侧重(差异化) |
|---|---|---|---|---|
| **每日主力页** | `/contexto-answer-today` | contexto hint(s) / answer today | **自身** | 提示分层在上 + 答案在下,吃整簇核心词 |
| Yesterday 页 | `/contexto-yesterday` | contexto yesterday | **自身** | 昨天那期,答案**默认展开**(已过期) |
| 归档页 | `/contexto/{N}` | contexto #{N} | **自身** | 以"**期号**"为核心,标题用 #{N} 主导 |

**关键约定:**
- 三类页面 canonical **各指自身**(打不同意图的词)。
- **文案模板必须真差异化**(H1、intro 段、模块顺序不同),不能只是同一段文字换标题——否则谷歌判重复。
- **主力页(今天)与"当期归档页 `/contexto/{N}`"是同一期的两个页面**:主力页用 `today` 语义主导,归档用 `#{N}` 语义主导;两者 intro/标题措辞不同。

---

## 1. (已取消)独立 Hints 页 —— 并入每日主力页

> **决策(B + 合并):** 不再单独做 `/contexto-hints-today`。
> `contexto hint(s)`(簇内最大词,27.1K)由**每日主力页** `/contexto-answer-today` 承接——该页"**提示分层在上、答案在下**",一个强页同时排 hint / hints / answer today 整簇词。
> 详见 `phase1-contexto-spec.md`。这样避免两个薄页自我竞争(word.tips 等头部站正是单页打全簇)。

---

## 2. Yesterday 页 `/contexto-yesterday`

**目标词:** `contexto yesterday`(170/KD26 容易)、`contexto answer yesterday`(480/KD27)、`yesterday's contexto`
**意图:** 用户错过昨天、来补看昨天答案。

**数据来源:** 期号 = `_today.json.current − 1`(自动指向昨天)。

**页面结构:**
1. **H1**:`Yesterday's Contexto Answer — #{N-1} ({昨天日期})`
2. **intro**:说明这是昨天(#{N-1})的答案与提示。
3. **答案区**:**默认展开**(已过期,无需折叠保护)——`answer` + `stats` + 关联词。
4. **提示回顾**:昨天的分层提示(可全部展开)。
5. **内链(重要)**:
   - `← Today's Contexto answer`(导去今天,承接流量)
   - `See puzzle #{N-1} archive →`(其实就是昨天的归档页)
   - 归档索引。
6. 页脚。

**SEO:**
- `<title>`:`Yesterday's Contexto Answer #{N-1} — {昨天日期}`
- canonical:自身(稳定 URL,每天内容滚动)
- **注意**:Yesterday 页与"昨天的归档页 `/contexto/{N-1}`"内容几乎相同 → 二者措辞差异化;Yesterday 用 "yesterday" 主导,归档用 "#{N-1}" 主导,canonical 各指自身。

---

## 3. 归档页 `/contexto/{N}`

**目标词:** `contexto #{N}`、`contexto {N}`、`contexto answer {N}`(长尾,单页量小但**海量累积**)
**意图:** 特定期号的永久答案页 —— 长尾复利引擎。

**生成方式:** 动态路由,遍历 `data/contexto/*.json` 为**每一期**生成一页。每天自增 1 页。

**页面结构:**
1. **H1**:`Contexto #{N} Answer & Hints ({该期日期})`(用**期号**主导)
2. **intro**:本页是第 {N} 期(对应日期)的答案与提示。
3. **提示分层** + **答案**(过期期号可默认展开;若 {N} 恰好是今天,则复用 Today 的折叠逻辑)。
4. **上一/下一期导航**:`← #{N-1}` / `#{N+1} →`(强内链网,利于爬取归档)。
5. **内链**:Today / Yesterday / 归档索引。
6. 页脚。

**SEO:**
- `<title>`:`Contexto #{N} — Answer & Hints ({日期})`
- canonical:自身
- 结构化数据:`Article`,`datePublished` = 该期日期
- **重复内容处理**:与 Today / Yesterday 的差异靠"期号主导 + 措辞不同";canonical 各指自身。

### 3b. 归档索引页 `/contexto/archive`(辅助,但建议 Phase 1 就做)
- 列出最近 N 期(倒序)链到各归档页 —— 给蜘蛛一个集中入口爬所有长尾页。
- 分页(每页 30~50 期)。
- H1:`Contexto Answer Archive — All Past Puzzles`

---

## 4. 游戏 Hub 页 `/contexto/`

**目标词:** `contexto`(辅助/导航词,**不主攻**——官方 contexto.me 占据)、`how to play contexto`、`what is contexto`
**意图:** 品牌/玩法入口 + 内链枢纽,承接"了解游戏"的搜索。

**页面结构:**
1. **H1**:`Contexto — Daily Answers, Hints & How to Play`
2. **What is Contexto**:游戏是什么(语义相似度猜词)。
3. **How to play**:玩法步骤(命中 `how to play contexto` 长尾)。
4. **今日入口卡片**:今天的答案页 / 提示页(动态显示当期 #{N})。
5. **最近归档列表**:最近 7~10 期链接(倒序)。
6. **FAQ**:重置时间、能不能重玩(引出 "unlimited")、提示怎么用等(命中问题词)。
7. 页脚。

**SEO:**
- `<title>`:`Contexto — Daily Answer, Hints & Guide`
- canonical:自身
- 结构化数据:`FAQPage`(用 FAQ 区)
- **不与答案页抢词**:Hub 打"玩法/介绍"意图,答案页打"今日答案"意图。

---

## 5. 首页 `/`

**目标词:** 站点品牌词(`hintoday`)+ 泛"daily puzzle answers"(弱),主要作为**枢纽**而非排名主力。
**意图:** 全站入口 + 今日各游戏答案索引(Phase 1 只有 Contexto,但结构预留多游戏)。

**页面结构:**
1. **H1**:`HintToday — Daily Puzzle Answers & Hints`
2. **一句话定位**:每天更新的谜题答案与提示聚合站。
3. **Today's Answers 卡片区**:各游戏今日答案入口(Phase 1 = Contexto 一张卡:显示 #{N} + 链到答案/提示页;卡片区结构预留,Phase 4 加游戏时直接扩)。
4. **How it works / 站点简介**:满足 AdSense 内容要求。
5. **内链**:各游戏 Hub、归档索引、About/Privacy/Contact。
6. 页脚(全站导航)。

**SEO:**
- `<title>`:`HintToday — Daily Puzzle Answers & Hints`
- canonical:自身
- 结构化数据:`WebSite`(可选 sitelinks searchbox 预留)

---

## 6. 全站共用规范(所有页面)

- **Header/Footer**:统一导航(首页 / Contexto Hub / 归档 / About / Privacy / Contact)。
- **新鲜度**:凡含当期数据的页面,H1 带期号+日期,`dateModified` 随构建更新。
- **内链网**:Today ↔ Yesterday ↔ 归档(上一/下一期)↔ 归档索引 ↔ Hub ↔ 首页,形成闭合可爬网。
- **广告位**:统一预留(内容顶/中/内链上方),**过审后启用**,占位先留。
- **性能/无障碍**:零阻塞 JS、LCP<2s、折叠交互可键盘操作、`aria-expanded`。
- **答案在 HTML 源码**:所有含答案页面遵守——答案文本存在于源码,仅 CSS 折叠,不用 JS 动态 fetch。

---

## 7. Phase 1 页面完成清单(DoD)

- [ ] Yesterday 页 `/contexto-yesterday` —— 自动指向 N-1、答案默认展开
- [ ] 归档页 `/contexto/{N}` —— 动态路由逐期生成 + 上/下期导航
- [ ] 归档索引 `/contexto/archive` —— 集中入口 + 分页
- [ ] Hub 页 `/contexto/` —— 玩法/FAQ/今日入口/最近归档
- [ ] 首页 `/` —— 今日答案卡片区(多游戏结构预留)
- [ ] 四类重叠页 canonical 各指自身 + 文案真差异化(判重复自查)
- [ ] 全站内链网闭合、Header/Footer 统一、广告位占位就绪
- [ ] 全部页面本地构建通过 + 移动端正常 + LCP<2s

---

## 8. 与 Today 页规格的关系
- 本文件 5 类页面**全部复用** `phase1-contexto-spec.md` 定义的数据结构(`{N}.json`)、提示分层组件、SEO 头组件。
- 差异只在:**H1/intro 措辞、模块顺序、答案默认展开与否、canonical 目标词**。
- 落地顺序建议:先每日主力页(已定稿)→ 归档页(复用度最高)→ Yesterday → Hub → 首页 → 归档索引。
