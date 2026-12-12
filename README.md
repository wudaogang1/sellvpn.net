# Sell VPN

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

测试会在本机 4173 端口启动静态预览，覆盖 1440px、390px 的浅色和深色模式，检查文章列表首屏、首页机场目录和筛选，以及手机回到顶部按钮。

| 命令 | 用途 |
| --- | --- |
| `pnpm run links:report` | 统计 Markdown 正文的站内入链、出链及入链较少的页面 |
| `pnpm run tags:report` | 统计 frontmatter 标签的使用次数 |
| `node scripts/unused-public-assets.mjs` | 构建后核对源文件和产物，列出未引用的静态资源及体积 |

合并或删除页面时，把旧地址与目标地址加入 `scripts/legacy-redirects.mjs`，并更新站内链接。推送到 `main` 会触发 GitHub Actions，构建、SEO 审计和 Playwright 回归测试全部通过后才发布到 `gh-pages`。Cloudflare Pages 读取产物根目录的 `_headers`，对 `/assets/` 下带内容指纹的文件使用一年缓存。

## 维护机场推荐和套餐对比

1. 在 `docs/机场推荐/2026-07-21-15家机场横向对照.md` 的首张表中，每家只选一个默认档。用 `@entry(id)` 和 `@review` 引用名录。要指向单评内的小节，末列写 `[说明](@review#锚点)`。保留原有 ID，便于继续引用 `#plan-id`。
2. 在 `docs/.vuepress/planFacts.ts` 按同一 ID 维护首个报价、周期、额度、资料日期及限制。在同文件的 trafficPacks 单列该品牌额外的一次性包。优惠状态对应同一档的订单。只在明确有该档记录时填写倍率和设备数。缺少周期的历史报价不参与比价。构建会核对表格的首个价格、周期、流量和优惠码有无。
3. 首页和主文的订阅筛选读取 `docs/机场推荐/机场订阅客户端与地区.md`。保留四个 `subscription-group-N` 分组、单家 `provider-*` 小节和 `by-region` 下各地区的链接。具体客户端记录见 `docs/.vuepress/clientEvidence.ts`，只列有明确配置或导入入口的记录。新别名可在 `docs/.vuepress/theme/airportReviewBrands.ts` 里指定锚点。
4. 数量或结论变动时同步修改导语、相关专题和 `tests/e2e/` 的预期名单。运行构建、SEO 审计和浏览器测试。抽查筛选结果、导出的 CSV 以及一条单档链接。价格资料日期独立于文章修订日和入口检测日。

## 机场入口监测

```sh
node scripts/check-airports.mjs
node --test scripts/check-airports.test.mjs
```

第一条命令会实际访问名录中的网站，向 `data/airport-status/YYYY-MM-DD.json` 追加一轮 UTC 观测，并更新 `latest.json`、`summary-30d.json` 和 `changelog.json`。第二条命令用测试数据验证检测逻辑。重新构建后，可在 `/status/` 查看来源、检测时间、近 30 天的成功次数和状态变化。

GitHub Actions 按北京时间每天 10:00 和 22:00 检测，也支持在 **Actions → Airport entry monitor → Run workflow** 手动运行。监测工作流使用 `contents: write` 提交变化，随后通过 `repository_dispatch` 触发部署。仓库规则需允许工作流写入 `main` 和 `gh-pages`。

## 新增机场

1. 在 `docs/机场测评/` 建立或确认测评文章，确定稳定的 `permalink`。
2. 在 `data/airports.json` 增加一条记录。`id` 使用唯一、稳定的英文标识，`name` 为展示名称，`entryUrl` 为核实过的完整入口，保留查询参数与片段。`reviewPath` 填测评的站内 URL，`addedAt` 填纳入监测的日期，格式为 `YYYY-MM-DD`。
3. 如入口属于新的联盟域名，把域名加入 `docs/.vuepress/affiliate-hosts.mjs` 的 `affiliateHostFragments`。域名条目涵盖其子域名，IP 入口填实际 IP。Markdown、浏览器、构建后处理和审计都使用同一份规则。
4. 在 `docs/reviews.md` 的适当分组用 `@review(id)` 和 `@invite` 增加表格行。若也收录进官网汇总，在 `docs/机场推荐/2026机场官网入口汇总.md` 用 `@entry(id)` 和 `@review` 建行。表格从名录取名称和链接。首页名录的“订阅资料”链接取自 `docs/机场推荐/机场订阅客户端与地区.md`，为新机场添加对应的 `### 名称 {#provider-id}` 小节。
5. 执行入口检测、构建和审计。核对 `/reviews/` 的测评链接、首页的订阅资料链接和 `/status/` 的新行。
