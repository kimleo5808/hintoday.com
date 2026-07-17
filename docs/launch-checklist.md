# HintToday —— 从零到上线操作 Checklist

> 图例:🧑 = 你的账号操作(我做不了) · 🤖 = 代码/我来做 · ⏳ = 需等待/观察
> 建议按顺序推进;每个大阶段做完再进下一步。

---

## 阶段 0 —— 账号与资产准备(全是 🧑)

- [ ] 🧑 注册域名 **`hintoday.com`**(在 Namecheap / Cloudflare Registrar / Porkbun 等)
- [ ] 🧑 顺手注册 **`hinttoday.com`**(双 T 兜底拼写,几美元)
- [ ] 🧑 注册/登录 **GitHub** 账号
- [ ] 🧑 注册/登录 **Cloudflare** 账号
- [ ] 🧑 准备一个 **Google 账号**(用于 Search Console + 后续 AdSense;建议独立账号)
- [ ] 🧑 确认本机已装 **Node.js(≥20)+ Git**(用于本地构建;`node -v` / `git -v` 能输出即可)

> 💡 数据源、hints 全部零成本,**不需要任何付费 API key**。

---

## 阶段 1 —— 建站与首次部署

**建仓与代码**
- [ ] 🧑 在 GitHub 新建**私有仓库** `hintoday`(先私有,上线前转公开或保持私有均可)
- [ ] 🤖 我初始化 Astro 项目骨架 + Contexto 各页面(按 `phase1-*` 规格)
- [ ] 🤖 我填入 1~2 期真实数据本地验证
- [ ] 🧑 把代码 push 到 GitHub 仓库

**接 Cloudflare Pages**
- [ ] 🧑 Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → 选 `hintoday` 仓库
- [ ] 🧑 构建设置:**Framework preset = Astro**;Build command `npm run build`;Output directory `dist`
- [ ] ⏳ 首次构建部署(约 1~2 分钟),得到临时域名 `xxx.pages.dev`,先打开验证页面正常

**绑定正式域名**
- [ ] 🧑 把 `hintoday.com` 的 **DNS 托管到 Cloudflare**(域名商处改 nameservers 为 Cloudflare 分配的)
- [ ] 🧑 Pages 项目 → **Custom domains** → 添加 `hintoday.com` 和 `www.hintoday.com`
- [ ] ⏳ 等 DNS 生效 + Cloudflare 自动签发 SSL(通常几分钟~1 小时)
- [ ] 🧑 决定主域:`hintoday.com`(裸域)或 `www`,另一个做 301 到主域
- [ ] 🧑 **`hinttoday.com`**:DNS 也放 Cloudflare → 用 **Bulk Redirect / Redirect Rule** 整站 **301** 到 `hintoday.com`

**里程碑:** 打开 `https://hintoday.com` 能看到 Contexto 答案页 → 阶段 1 完成 ✅

---

## 阶段 2 —— 每日自动化

- [ ] 🤖 我写 `scripts/fetch-daily`(拿答案 → 规则+词典 API 生成 hints → 写数据)
- [ ] 🤖 我写 `.github/workflows/daily-update.yml`(cron **04:00 UTC** → commit → 触发 Pages 部署)
- [ ] 🧑 在 GitHub 仓库 **Settings → Actions → 确保 Actions 有写权限**(允许 workflow 提交)
- [ ] 🤖 接失败告警(邮件 / Telegram —— 若用 Telegram,需你提供 bot token + chat id;邮件方案可零配置走 GitHub 通知)
- [ ] 🧑 手动触发一次 workflow(Actions → Run workflow)验证跑通
- [ ] ⏳ **连续观察 3~5 天**:每天是否自动新增当期数据、页面是否刷新、有无告警

**里程碑:** 连续几天无人值守、答案每天自动更新 → 阶段 2 完成 ✅

---

## 阶段 3 —— SEO + 合规 + AdSense

**SEO 基建**
- [ ] 🤖 自动生成 `sitemap.xml` + `robots.txt`
- [ ] 🤖 结构化数据(schema.org)、canonical、`dateModified` 埋点
- [ ] 🧑 **Google Search Console**:添加资源 `hintoday.com` → 用 **DNS 记录**验证(Cloudflare 里加一条 TXT)
- [ ] 🧑 GSC 提交 **sitemap**(`https://hintoday.com/sitemap.xml`)
- [ ] 🧑 GSC 用 **URL 检查**手动请求收录首页 + Today 答案页(加速首次抓取)

**统计**
- [ ] 🧑 Cloudflare → **Web Analytics** 开启(免费、隐私友好),拿到片段
- [ ] 🤖 我把 Analytics 片段接进全站 layout

**合规内容(AdSense 前置,必须先做)**
- [ ] 🤖 我撰写 **About / Privacy Policy / Contact** 三页(Privacy 需含 cookie/广告披露)
- [ ] 🧑 检查导航里能点到这三页(AdSense 审核看重清晰导航)
- [ ] 🧑 确认站点已有**足够真实内容**(建议:Contexto 跑满 ≥2~3 周、多个归档页 + 玩法说明,别只有空壳)

**申请 AdSense**
- [ ] 🧑 注册 **Google AdSense**,提交 `hintoday.com`
- [ ] 🧑 按提示把 AdSense 验证代码放进 `<head>`(告诉我，🤖 我加到 layout)
- [ ] ⏳ 等审核(几天~两周);被拒就按理由补内容/合规再申
- [ ] 🧑 通过后:把 AdSense 给的 **`ads.txt`** 内容告诉我 → 🤖 我放到站点根目录
- [ ] 🤖 把预留的广告位换成真实广告单元(顶/中/内链上方,不遮内容)

**里程碑:** AdSense 过审 + 广告展示 + GSC 开始有展现 → 阶段 3 完成 ✅

---

## 阶段 4 —— 上线后(增长)

- [ ] 🧑 ⏳ 每周看一次 GSC:`contexto answer today` 等词的**展现/排名**走势
- [ ] 🤖 迭代提示体验(分层交互、加载速度、"unlimited 无限玩"嵌入)
- [ ] 🤖 铺西语/葡语页面(吃阿根廷/巴西大盘,Phase 4)
- [ ] 🤖 扩第 2、3 个游戏(先验证词 → 复用模板)
- [ ] 🧑 观察每日 Action 稳定性,偶发失败按告警手动兜底

---

## ⚠️ 常见坑(提前避雷)

1. **DNS 没托管到 Cloudflare** → Custom domain / SSL 会卡住。域名商处 nameservers 一定要改成 Cloudflare 的。
2. **AdSense 太早申请** → 内容太薄必被拒。**先让站跑满 2~3 周、有实打实的答案/归档/玩法内容再申**。
3. **忘了 About/Privacy/Contact** → AdSense 直接拒。这三页是硬门槛。
4. **`hinttoday.com` 忘了做 301** → 拼错的流量丢失 + 潜在重复内容。
5. **每日 Action 没写权限** → workflow 无法自动 commit,数据不更新。Settings→Actions 里放开。
6. **答案页用 JS 动态加载答案** → 爬虫读不到,失去新鲜度关键词。规格已定:**答案写进 HTML,只做 CSS 折叠**。
7. **首发时效** → cron 04:00 UTC 已能赶在美国早高峰前;因答案可提前取,不必纠结抢秒。

---

## 一页速览:你(🧑)总共要做的关键动作

1. 注册 hintoday.com + hinttoday.com
2. 建 GitHub 私有仓库,push 代码
3. Cloudflare Pages 连仓库 + 绑域名 + SSL
4. hinttoday.com 做 301
5. GitHub Actions 开写权限,手动跑一次验证
6. Search Console 验证 + 提交 sitemap
7. 开 Cloudflare Web Analytics
8. 站点跑满 2~3 周后申请 AdSense,过审后给我 ads.txt

其余(代码、页面、SEO 埋点、hints、合规文案、广告位)都是 🤖 我来。
