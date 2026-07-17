# HintToday — 需求文档 (PRD)

> 每日谜题答案聚合站 · GitHub + Cloudflare Pages · AdSense 变现
> 最后更新:2026-07-16

---

## 1. 项目概述

**一句话定位:** 做一个中性品牌的「每日谜题答案 / 提示」聚合站,首发切入 **Contexto**,验证跑通后横向扩展到其它独特命名的每日游戏(Costcodle、Timeguessr 等),靠 **Google AdSense** 变现。

**域名:** `hintoday.com`(Hint + Today,中性可扩展、无商标风险)。备用拼写 `hinttoday.com` 做 301 兜底。

**商业模式:** 免费工具/内容站 + 展示广告(AdSense)。SEO 自然流量为唯一获客渠道,零获客成本,高毛利。

---

## 2. 机会依据(已验证)

- **Contexto 答案簇搜索量大且干净**:`contexto answer today` 美国 9.9K / KD 31;`contexto hint` 27.1K / KD 35;`contexto hints` 5.4K / KD 33;`contexto yesterday` KD 26。整簇美国 ≈ 50K+/月,趋势上涨。
- **意图为信息型**(非导航),官方 contexto.me 不做每日答案,这块流量让给第三方。
- **铁证:零权重页面可排首页** —— `contexto answer today` SERP 第 7、8 名(f6s.com、skins.cash)页面权重 0、外链 0、引荐域名 0 仍进第一页。证明该品类排名靠**新鲜度 + 页面结构**,不靠外链/域名。
- **域名不影响排名**:第 1 名 word.tips 靠 URL 路径 `/todays-contexto-answer` 排名,域名不含 contexto。
- **竞争多为"顺手做"的泛游戏媒体**(destructoid、progameguides、beebom 等),缺专注站,可从 2~5 名切入。

---

## 3. 目标与成功指标

| 阶段 | 目标 |
|---|---|
| 30 天 | Contexto 全套页面上线,每日自动更新稳定运行,提交 sitemap,申请 AdSense。 |
| 90 天 | `contexto answer today` 等核心词进前 20;通过 AdSense;日均自然流量 > 500。 |
| 180 天 | 核心词进前 10;扩展 2~3 个游戏 + 西/葡语言;日均自然流量 > 5,000。 |

**北极星指标:** 自然搜索日活访问量(organic sessions/day)。

---

## 4. 目标关键词(第一批 · Contexto)

| 页面 | 主关键词 | 美国量 | KD |
|---|---|---|---|
| **每日主力页**(提示+答案合一) | contexto hint / contexto hints / contexto answer today | 27.1K / 5.4K / 9.9K | 35 / 33 / 31 |
| Yesterday 页 | contexto yesterday / answer yesterday | 170 / 480 | 26 / 27 |
| 归档页 | contexto #{N} | 长尾 | 低 |
| Hub 页 | how to play contexto / what is contexto(指南意图,不打答案词) | — | 低 |

> **架构决策(B + 合并):** 站点为**多游戏聚合站**——根目录 `/` 是枢纽,不是 contexto 页;Contexto 放子路径。**一个游戏一天一个强页**(提示在上、答案在下),同时吃 `contexto hint(s)` + `contexto answer today` 整簇核心词,不再拆分独立 Hints 页(避免自我竞争)。

---

## 5. 技术选型

| 层 | 选型 | 理由 |
|---|---|---|
| 站点生成 | **Astro (SSG)** | 默认零 JS、加载快、支持 island 做交互;内容站首选。 |
| 托管/CDN | **Cloudflare Pages** | GitHub 原生联动、全球 CDN、免费额度充足。 |
| 自动化 | **GitHub Actions (cron)** | 每日拿答案 → commit → 触发重建部署。 |
| 数据 | **仓库内 JSON**(content-as-data) | 每期一个文件,全站可复现,归档天然。 |
| 交互 | **原生 JS** | 提示分层仅需少量脚本,不引重框架。 |
| 分析 | **Cloudflare Web Analytics** | 免费、隐私友好、不拖速度。 |
| 备选 | Hugo | 归档页达数万级、构建变慢时再评估迁移。 |

---

## 6. 功能需求

### 6.1 页面类型
- **首页 `/`**(枢纽,多游戏):今日各游戏答案索引 + 导航 + 站点说明。**不是 contexto 页。**
- **Contexto 每日主力页 `/contexto-answer-today`**:稳定 URL,每日刷新;**提示分层在上、今日答案在下**,一个页吃整簇核心词(hint/hints/answer today)。**排名主力。**
- **Yesterday 页 `/contexto-yesterday`**:自动指向昨天那期,答案默认展开。
- **归档页 `/contexto/{N}`** + **归档索引 `/contexto/archive`**:每期一页 + 集中入口,长尾。
- **游戏 Hub `/contexto/`**:玩法/FAQ/入口(指南意图,不打答案词)。
- **合规页**:`/about`、`/privacy`、`/contact`。

### 6.2 提示分层(Hint Ladder)
渐进揭示,拉长停留时间:主题线索 → 字数/首字母 → 点击展开答案。默认不直接暴露答案。

### 6.3 每日更新流水线
定时 Action:获取当日答案+提示 → 写入 `/data/contexto/{N}.json` → 更新 today 指针 → commit → CF Pages 自动部署。含**失败告警**。

### 6.4 数据驱动模板
一套模板,换游戏只换数据源;新增游戏边际成本极低。

---

## 7. 非功能需求

- **性能**:LCP < 2s,页面默认零阻塞 JS,图片压缩/懒加载。
- **SEO**:自动 sitemap、结构化数据(schema.org)、canonical、hreflang、新鲜度信号(dateModified + H1 带日期期号)、内链网(today↔yesterday↔归档↔跨游戏)。
- **合规**:About/Privacy/Contact 齐全;内容原创有价值(玩法说明+分层提示,不只堆答案);AdSense 政策合规。
- **可扩展**:多游戏 + 多语言路径预留;CF Pages 单次部署 2 万文件上限内(数年余量)。
- **可靠性**:每日更新失败有告警,可手动兜底,避免掉排名。

---

## 8. 风险与对策

| 风险 | 等级 | 对策 |
|---|---|---|
| 每日答案获取不稳定/不准 | 🟡 中(已从🔴下调) | 已确认官方 API `giveup/{N}` 直接返回答案且**可提前预取**;主源+备源比对+告警。详见 `docs/data-source-contexto.md`。 |
| 抢首发不够快掉新鲜度 | 🟢 低(已从🟡下调) | 答案可提前获取,无需赛跑;cron 固定 04:00 UTC 从容预取。 |
| AdSense 审核被拒 | 🟡 中 | 先做扎实内容+合规页再申请,勿堆广告。 |
| 商标/平台风险 | 🟢 低 | 域名中性;游戏名仅用于 URL 路径的描述性用途;不碰 NYT/LinkedIn 强商标做主攻。 |
| 竞争涌入 | 🟡 中 | 靠"专注+更快+提示体验+归档长尾"建立差异,尽快先发。 |

---

## 9. 里程碑(Phased Roadmap)

- **Phase 1 — 单游戏跑通**:Astro 骨架 + Contexto 全套页面 + 手动填一天数据验证。
- **Phase 2 — 自动化**:GitHub Action 每日更新 + 告警,稳定连跑数日。
- **Phase 3 — 上线合规+变现**:补 About/Privacy/Contact + 申请 AdSense + 提交 sitemap。
- **Phase 4 — 扩展**:加西/葡语言;横向扩 Costcodle / Timeguessr 等游戏。

---

## 10. 详细 TODO List

### Phase 0 — 准备
- [ ] 注册 `hintoday.com`(顺手注册 `hinttoday.com` 做 301 兜底)
- [ ] 创建 GitHub 仓库 `hintoday`
- [ ] Cloudflare 账号就绪,准备接管 DNS
- [x] 确认 Contexto 每日答案的**可靠数据来源** —— ✅ 官方 API `api.contexto.me/machado/en/giveup/{N}` 直接返回答案,答案可提前获取。详见 `docs/data-source-contexto.md`
- [x] 确认 Contexto 每日**重置时间** —— ✅ 本地午夜滚动,但答案可提前拿,cron 定 04:00 UTC 即可(无需卡点)
- [x] 确认日期↔期号锚点 —— ✅ `#1397 = 2026-07-16 (badge)`,公式已验证

### Phase 1 — 单游戏跑通(不含自动化)
- [ ] 初始化 Astro 项目,配置基础 layout(header/footer/SEO 头/广告位占位)
- [ ] 定义数据结构 `data/contexto/{N}.json` schema(见 `docs/phase1-contexto-spec.md`)
- [ ] 手动填入 1~2 天真实数据用于验证
- [ ] 实现 **Contexto 每日主力页** `/contexto-answer-today`(提示+答案合一,第一个可交付,详见 spec)
- [ ] 实现 **归档页** `/contexto/{N}`(动态路由生成)+ **归档索引** `/contexto/archive`
- [ ] 实现 **Yesterday 页** `/contexto-yesterday`
- [ ] 实现 **游戏 Hub 页** `/contexto/`(指南意图)
- [ ] 实现 **首页** `/`(多游戏枢纽,结构预留)
- [ ] 实现**提示分层交互**(island / 原生 JS)
- [ ] 本地构建 + 预览验证所有页面
- [ ] 部署到 Cloudflare Pages(手动首发验证)

### Phase 2 — 每日自动化
- [ ] 编写 `scripts/fetch-daily`(拿答案 → 写数据 → 更新指针)
- [ ] 配置 `.github/workflows/daily-update.yml`(cron + commit + push)
- [ ] 接入失败告警(邮件/Telegram)
- [ ] 连续观察 3~5 天,确认稳定与首发时效

### Phase 3 — SEO + 合规 + 变现
- [ ] 自动 sitemap + robots.txt
- [ ] 结构化数据(schema.org)埋点
- [ ] canonical / hreflang / dateModified 校验
- [ ] 撰写 About / Privacy / Contact 页
- [ ] Google Search Console 验证 + 提交 sitemap
- [ ] Cloudflare Web Analytics 接入
- [ ] 内容打磨(玩法说明、提示质量)后申请 AdSense
- [ ] AdSense 过审后铺设广告位

### Phase 4 — 扩展
- [ ] 抽象模板,支持多游戏配置化
- [ ] 加西语 `/es/` + 葡语 `/pt/` 路径与文案
- [ ] 调研并接入第 2 个游戏(Costcodle / Timeguessr,先验证词再做)
- [ ] 归档索引页 + 站内搜索(可选)
- [ ] 监控各页排名,迭代提示体验

---

## 11. 相关文档
- `docs/phase1-contexto-spec.md` —— Phase 1 第一个可交付(Contexto Today 答案页)详细规格
- `docs/phase1-remaining-pages-spec.md` —— Phase 1 其余页面(Hints/Yesterday/归档/Hub/首页)规格 + 重复内容策略
- `docs/data-source-contexto.md` —— Contexto 每日答案数据源调研结论(API/锚点/容错/hints 方案/cron 建议)
- `docs/launch-checklist.md` —— 从零到上线的完整操作清单(标注 🧑你做 / 🤖我做 / 常见坑)
