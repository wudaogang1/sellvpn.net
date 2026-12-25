# SellVPN · 2026 机场推荐与 VPN 选购指南

个人博客 · [sellvpn.net](https://sellvpn.net/)

## [免费机场订阅](https://sellvpn.net/free/)

SellVPN 将公开分享的节点按配置去重，再生成 Clash 和 V2Ray 两种订阅。两种格式包含相同的节点，按客户端选一种即可。请在订阅页查看本批节点的检测方式。

> [!WARNING]
> **使用前请先测试**　受所在地区和运营商线路影响，部分节点即使通过初筛，也可能**连接超时**。导入订阅后，**请先在当前网络下用客户端测试**，再选择能正常连接的节点使用。

> [!CAUTION]
> **风险提示**　免费节点由第三方运营，可能记录访问活动或随时失效。**请勿通过这些节点登录重要账号、付款或传输敏感信息。**
>
> 遇到证书警告，**请立即断开，切勿跳过验证。**
>
> Clash 的「自动优选」只检测连通性和延迟，无法判断节点是否可信。使用该分组时，客户端每 6 小时复测一次，会消耗流量。

[复制今日订阅地址](https://sellvpn.net/free/) · [Clash 固定链接](https://sellvpn.net/sub/clash.yaml) · [V2Ray 固定链接](https://sellvpn.net/sub/v2ray.txt) · [最近更新记录](https://sellvpn.net/sub/status.json)

Clash 和 V2Ray 的订阅地址与下载文件名每天北京时间零点更新，分别为 `sellvpn.net-YYYY-MM-DD.yaml` 和 `sellvpn.net-YYYY-MM-DD.txt`。固定地址和往日地址都会返回最新订阅，已导入的地址可以继续使用。

**节点更新时间**　计划每天北京时间 08:23、20:23 更新。页面顶部和底部显示当前已发布节点的生成时间。客户端可设置每 12 小时自动刷新。

**节点检测**　每次更新前，GitHub Actions 用 Mihomo 逐条检查能否通过节点访问本站图标并收到 HTTPS 200 响应。每次最多等 6 秒，首轮结束后重试失败项一次。两种订阅只保留通过初筛的节点。[查看检测方法](https://sellvpn.net/review-methodology/#free-subscription)

**使用方法**　在「免费机场」按客户端复制一条订阅地址，导入后选择节点，先用无需登录的网页测试。保留原配置，用完后恢复原来的代理设置。

- **Clash Verge Rev** 打开「订阅」，粘贴 Clash 地址，点击「导入」。新版配置的 SellVPN 分组默认选择「自动优选」，优先使用当前网络下延迟较低的可用节点。也可以手动固定节点。更新旧配置后，请检查客户端是否保留了上次的手选项。
- **v2rayN** 打开「订阅分组设置」，新增分组，粘贴 V2Ray 地址并保存。更新当前订阅，选择节点并设为活动服务器。此格式不包含 Clash 的自动优选分组。

[使用方法与风险提示](https://sellvpn.net/free/) · [采集代码](scripts/free-sub/update.mjs) · [定时任务](.github/workflows/free-sub.yml)

<details>
<summary>本地运行及更新机制</summary>

本地生成使用 Node.js 22、项目指定的 pnpm 和 Mihomo（验证版本 v1.19.35）。从 PATH 查找 `mihomo`，也可通过 `MIHOMO_BIN` 指定现有可执行文件的绝对路径。

默认使用运行环境的当前网络，不修改系统代理。GitHub 任务独立运行，无需个人电脑在线。

```sh
pnpm install --frozen-lockfile
node --test scripts/free-sub/update.test.mjs
node scripts/free-sub/update.mjs
pnpm docs:build
pnpm docs:preview -a 127.0.0.1 -p 4189 -c-1
```

打开 `http://127.0.0.1:4189/free/`。本地静态预览请使用 `/sub/clash.yaml` 和 `/sub/v2ray.txt`，带日期的下载地址由线上 Cloudflare Pages Worker 处理。生成记录位于 `/sub/status.json`。本地生成结果由 Git 忽略。

本地配置保存在仓库外的 `~/.config/sellvpn/subscriptions.txt`，每行一个 HTTPS 订阅地址。GitHub Actions 从仓库密钥 `SELLVPN_SUB_URLS` 读取配置。仅保留使用公网 IPv4 的部分 Shadowsocks AEAD 和 VLESS WebSocket TLS 配置。请仅配置已获再分发授权的来源。

免费订阅由 **Free subscriptions** 独立定时刷新。要立即更新，在 GitHub 的 **Actions → Free subscriptions → Run workflow** 选择 `main`。任务只安装 `scripts/free-sub` 下锁定的依赖，下载固定版本的 Mihomo 并校验 SHA-256。内核不可用、采集全部失败、检测前后直连本站的对照请求失败、没有节点通过或配置校验失败时，保留上一版。

订阅任务只向 `gh-pages` 提交 `sub/clash.yaml`、`sub/v2ray.txt` 和 `sub/status.json`。网站的 `deploy` 任务跳过整个 `sub/` 目录，文章构建或检查失败不影响订阅刷新。两边同时发布时，[发布脚本](scripts/publish-pages.sh) 会在最新提交上重试，保留另一边的改动。

每轮最多尝试 3 次。首次发布未成功，等 1 分钟后从头重试，仍未成功再等 3 分钟做最后一次尝试。任一次发布成功即停止，手动取消不会触发重试。连续 3 次失败后，本轮标记为失败，线上保留上一次成功的订阅。

仅在本机需要单独对照国内线路时，才显式设置 `SELLVPN_INTERFACE` 指定物理网卡，并提供该线路的 `SELLVPN_DNS`（macOS 可读取 DHCP DNS）。该可选模式使用 curl、本站 Cloudflare trace 和 IPIP 核验出口，会向检测服务和节点暴露该线路的公网 IP。GitHub 刷新不使用此模式。

</details>

[**对比 25 家套餐**](https://sellvpn.net/posts/vpn-airport-ranking-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme#plans)　·　[**查官网入口状态**](https://sellvpn.net/status/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme)　·　[**按客户端找订阅**](https://sellvpn.net/posts/airport-subscription-clients-regions/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme)　·　[**查优惠码**](https://sellvpn.net/posts/airport-coupon-table/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme)

**同样能用约 200 GB，为什么一档标 200 GB，另一档标 1,200 GB？** 如果线路按 6 倍扣量，传输 1 GB 会扣掉 6 GB 额度。比较价格前，先把套餐换算成自己能用的流量，再核对有效期和同时在线设备数。

## 六个套餐，六种容易看漏的限制

下表摘自 [SellVPN](https://sellvpn.net/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) 的 2026 年套餐记录，按使用场景选例。点击名称可查看资料来源和限制。价格以人民币计，日期为当时的报价记录日，购买前请重新核对结算页。

| 使用场景与测评 | 记录价与购买限制 |
| :--- | :--- |
| **偶尔备用**<br>[网际快车](https://sellvpn.net/posts/wangjikuai-review-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) | ¥6.80 一次买 20 GB · 11/04<br>按总量扣费。若全程用 5 倍线路，约能传 4 GB。 |
| **每月约 200 GB**<br>[小明 Cloud](https://sellvpn.net/posts/xiaomingcloud-review-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) | ¥5/月 · 200 GB · 11/20<br>按已记录的 1 倍节点估算，换线路要再看倍率。 |
| **多台设备共用**<br>[极速 123](https://sellvpn.net/posts/jisu123-review-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) | ¥15.99/月 · 1,200 GB · 11/17<br>按 6 倍扣量约能传 200 GB，这一档同时限 3 台。 |
| **已有客户端**<br>[XXYUN](https://sellvpn.net/posts/xxyun-review-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) | ¥9.99/月 · 100 GB · 11/08<br>记录中使用官方客户端或专用 x86 软路由插件，先确认设备兼容。 |
| **在意重置日**<br>[山水云](https://sellvpn.net/posts/shanshuiyun-review-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) | ¥12/月 · 100 GB · 11/12<br>次月购买日重置，月初未必恢复额度。 |
| **比较首购与续费**<br>[U1S1](https://sellvpn.net/posts/u1s1-review-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) | ¥24.50/月 · 150 GB · 12/03<br>当次验券预览为 ¥19.60，续费能否继续打折待核。 |

**算一笔账。** 按表中的倍率用足 200 GB，小明 Cloud 每 100 GB 约 ¥2.50，极速 123 约 ¥8.00。这个算法只比较流量成本，晚高峰速度要另测。很少用的人可以先看 [按量包与月付对照](https://sellvpn.net/posts/vpn-airport-ranking-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme#samples)。

> 站内部分文章含推广链接。通过这些链接注册或购买服务，我可能获得佣金。[查看联盟披露](https://sellvpn.net/affiliate-disclosure/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme)

## 按问题查资料

| 你想了解什么 | 从这里开始 |
| :--- | :--- |
| 第一次买，怎么选？ | [机场和 VPN 的区别](https://sellvpn.net/blog/vpn-vs-airport/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [估算每月用量](https://sellvpn.net/article/jeslp91s/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [低价套餐对比](https://sellvpn.net/posts/cheap-airport-ranking-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) |
| 常用 AI 工具或看视频？ | [AI 使用场景与限制](https://sellvpn.net/posts/chatgpt-airport-ranking-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [流媒体套餐与测试记录](https://sellvpn.net/posts/streaming-airport-ranking-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) |
| 手机和电脑怎么配置？ | [Clash Verge](https://sellvpn.net/blog/clash-verge/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [Clash Mi](https://sellvpn.net/blog/clashmi/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [Shadowrocket 小火箭](https://sellvpn.net/blog/shadowrocket/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) |
| 付款前还要查什么？ | [品牌测评目录](https://sellvpn.net/reviews/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [购买风险清单](https://sellvpn.net/posts/airport-risk-checklist-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [测速方法](https://sellvpn.net/posts/airport-speed-test-method-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) |

## 官网打不开时，先查最近 30 天

[官网入口与优惠记录](https://sellvpn.net/posts/airport-official-links-2026/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [近 30 天监测结果](https://sellvpn.net/status/?utm_source=github&utm_medium=referral&utm_campaign=sellvpn_readme) · [最新一轮 JSON](data/airport-status/latest.json) · [运行日志](https://github.com/wudaogang1/sellvpn.net/actions/workflows/airport-monitor.yml)

监测任务计划在北京时间每天 10:00 和 22:00 运行。入口能打开，只能说明检测当时网页有响应。登录、付款和实际线路表现需要分别验证。偶发失败时，可以先查看前后几次的结果。

发现价格变化或失效链接，欢迎[提交纠错](https://github.com/wudaogang1/sellvpn.net/issues/new)。请附上品牌、套餐、页面地址和查看日期。截图请遮住邮箱、订单号和订阅链接。

---

<details>
<summary><strong>开发与维护 · 本地运行、构建审计、监测和新增机场</strong></summary>

sellvpn.net 是用 VuePress 2 和 vuepress-theme-plume 构建的中文静态站，收录机场对照、单家测评、客户端教程和官网入口监测。文章位于 `docs/`，公开 URL 取自 Markdown frontmatter 的 `permalink`。站点和导航配置在 `docs/.vuepress/config.ts`，自定义布局与组件在 `docs/.vuepress/theme/`。

## 本地开发

使用 Node.js 22.12 或更新的 22.x 版本，以及项目指定的 pnpm 10.15.0。在仓库根目录运行以下命令，然后打开终端显示的本地地址。

```sh
pnpm install --frozen-lockfile
pnpm run docs:dev
```

## 本地设计检查

仓库保留 Codex 的 Impeccable 检查配置。新机器需要在仓库根目录运行 `impeccable install --project --providers=codex` 安装项目技能。重新加载 Codex 设置后，在 `/hooks` 中查看并确认项目钩子。可用 `.agents/skills/impeccable/scripts/impeccable doctor --json` 检查配置。技能文件和个人授权只保存在本地。未安装技能时，钩子会跳过检查，网站仍可正常构建。

## 构建与审计

```sh
pnpm run docs:build
node scripts/seo-audit.mjs
pnpm run docs:preview
```

构建产物在 `docs/.vuepress/dist/`。`docs:build` 会运行 `scripts/postbuild-seo.mjs`，处理链接、图片、页面元数据和旧地址跳转。先构建再审计，确认终端显示 `generated HTML verified`。预览命令用于查看这次构建的静态页面。

构建后可以运行与部署相同的 Playwright 回归测试。首次运行先安装 Chromium。

```sh
pnpm exec playwright install --only-shell chromium
pnpm run test:e2e
```

测试会在本机 4173 端口启动静态预览，覆盖 1440px、390px 的浅色和深色模式，检查文章列表首屏、博客首页和机场名录筛选，以及手机回到顶部按钮。

| 命令 | 用途 |
| --- | --- |
| `pnpm run links:report` | 统计 Markdown 正文的站内入链、出链及入链较少的页面 |
| `pnpm run tags:report` | 统计 frontmatter 标签的使用次数 |
| `node scripts/unused-public-assets.mjs` | 构建后核对源文件和产物，列出未引用的静态资源及体积 |

合并或删除页面时，把旧地址与目标地址加入 `scripts/legacy-redirects.mjs`，并更新站内链接。推送到 `main` 会触发 GitHub Actions，构建、SEO 审计和 Playwright 回归测试全部通过后才发布到 `gh-pages`。Cloudflare Pages 读取产物根目录的 `_headers`，对 `/assets/` 下带内容指纹的文件使用一年缓存。

## 维护机场推荐和套餐对比

1. 在 `docs/机场推荐/2026-07-21-15家机场横向对照.md` 的首张表中，每家只选一个默认档。用 `@entry(id)` 和 `@review` 引用名录。要指向单评内的小节，末列写 `[说明](@review#锚点)`。保留原有 ID，便于继续引用 `#plan-id`。
2. 在 `docs/.vuepress/planFacts.ts` 按同一 ID 维护首个报价、周期、额度、资料日期及限制。在同文件的 trafficPacks 单列该品牌额外的一次性包。优惠状态对应同一档的订单。只在明确有该档记录时填写倍率和设备数。缺少周期的历史报价不参与比价。构建会核对表格的首个价格、周期、流量和优惠码有无。
3. 机场名录和主文的订阅筛选读取 `docs/机场推荐/机场订阅客户端与地区.md`。保留四个 `subscription-group-N` 分组、单家 `provider-*` 小节和 `by-region` 下各地区的链接。具体客户端记录见 `docs/.vuepress/clientEvidence.ts`，只列有明确配置或导入入口的记录。新别名可在 `docs/.vuepress/theme/airportReviewBrands.ts` 里指定锚点。
4. 数量或结论变动时同步修改导语、相关专题和 `tests/e2e/` 的预期名单。运行构建、SEO 审计和浏览器测试。抽查筛选结果、导出的 CSV 以及一条单档链接。价格资料日期独立于文章修订日和入口检测日。

## 机场入口监测

```sh
pnpm exec playwright install --only-shell chromium
node scripts/check-airports.mjs
node --test scripts/check-airports.test.mjs
```

安装 Chromium 后，第二条命令会实际访问名录及 `data/monitor-only.json` 中的网站，向 `data/airport-status/YYYY-MM-DD.json` 追加一轮 UTC 观测，并更新 `latest.json`、`summary-30d.json` 和 `changelog.json`。浏览器复查记录登录或注册表单、页面跳转及公开配置请求状态，不提交凭据。第三条命令用测试数据验证检测逻辑。重新构建后，可在 `/status/` 查看来源、检测时间、近 30 天的成功次数和状态变化。

GitHub Actions 按北京时间每天 10:00 和 22:00 检测，也支持在 **Actions → Airport entry monitor → Run workflow** 手动运行。监测工作流使用 `contents: write` 提交变化，随后通过 `repository_dispatch` 触发部署。仓库规则需允许工作流写入 `main` 和 `gh-pages`。

## 新增机场

1. 在 `docs/机场测评/` 建立或确认测评文章，确定稳定的 `permalink`。
2. 在 `data/airports.json` 增加一条记录。`id` 使用唯一、稳定的英文标识，`name` 为展示名称，`entryUrl` 为核实过的完整入口，保留查询参数与片段。`reviewPath` 填测评的站内 URL，`addedAt` 填纳入监测的日期，格式为 `YYYY-MM-DD`。
3. 如入口属于新的联盟域名，把域名加入 `docs/.vuepress/affiliate-hosts.mjs` 的 `affiliateHostFragments`。域名条目涵盖其子域名，IP 入口填实际 IP。Markdown、浏览器、构建后处理和审计都使用同一份规则。
4. 在 `docs/reviews.md` 的适当分组用 `@review(id)` 和 `@invite` 增加表格行。若也收录进官网汇总，在 `docs/机场推荐/2026机场官网入口汇总.md` 用 `@entry(id)` 和 `@review` 建行。表格从名录取名称和链接。机场名录的“订阅资料”链接取自 `docs/机场推荐/机场订阅客户端与地区.md`，为新机场添加对应的 `### 名称 {#provider-id}` 小节。
5. 执行入口检测、构建和审计。核对 `/reviews/` 的测评链接、`/airports/` 的订阅资料链接和 `/status/` 的新行。

</details>
