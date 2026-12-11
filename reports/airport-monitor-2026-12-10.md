# 机场官网入口监测交付记录

首轮本地观测于 2026 年 12 月 10 日 17:10 UTC 完成。38 个入口全部返回 HTTP 200，HTTPS 证书全部通过本机校验。8 个收录地址直接使用 IP。每家目前只有 1 次样本，首次观测建立基线，状态变化记录为 0 条。

## 数据与统计口径

名录取两个来源表的并集。测评目录有 38 家，官网入口表中的 36 家均可在测评目录找到，另外两家是 Flybit 和 SSONE。`addedAt` 记录纳入监测的日期。云界线原有不同的首页邀请码，现统一使用两张来源表一致的 `C5fSiHQU`。首页另有两家仅提供订阅资料的服务商，监测范围沿用指定的两张表。

30 天可用率取滚动 30 × 24 小时内的成功轮数除以实际轮数。本地首轮和后续 GitHub Actions 样本均带有来源。一次重试仍计为一个样本。入口更换后，表格对新地址显示“待检测”，同一家机场此前的观测继续计入汇总。

## 验收

| 检查 | 结果 |
| --- | --- |
| 本地实测 | Node 22.24.0 执行 `node scripts/check-airports.mjs`，已生成 UTC 日档、最新观测、30 天汇总和变动日志 |
| 检测器测试 | 5 项通过，涉及跳转、重试、超时、TLS 错误、跨日归档、可用率、恢复事件及重跑 |
| 构建与审计 | `pnpm run docs:build` 生成 70 个 HTML 页面，`node scripts/seo-audit.mjs` 通过，核对 65 个内容路由 |
| HTML | 直接读取 `dist/status/index.html` 验证 38 行的入口、状态、可用率、样本数、UTC 时间和测评地址。所有入口带 `sponsored nofollow noopener` |
| 状态变化展示 | 用 61 条内存样本验证 SSR 只展示最近 50 条，顺序从新到旧。另已验证证书错误、入口换址待测和无样本时的显示 |
| 搜索发现 | Dataset 的 `dateModified` 和 sitemap 的 `lastmod` 均为 `2026-12-10T17:10:13.896Z`。首页、主榜单、测评目录与导航均链接到 `/status/` |
| 工作流 | 临时 Git 仓库已验证有变化时提交、无变化时跳过、失败重跑补发部署通知，以及并发提交后重新采样。GitHub 线上运行待工作流进入默认分支后验证 |
| 301 | 本次监测功能新增 0 条 |

## 仓库设置

1. 在 **Settings → Actions → General** 启用 GitHub Actions，允许现有部署工作流使用的第三方 Actions。监测与部署的 YAML 都已声明 `contents: write`，组织或仓库策略需要允许该权限。[GitHub 仓库 Actions 设置](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)
2. 确认 `main` 为默认分支，分支保护规则允许监测写入 `main`、现有部署写入 `gh-pages`。工作流进入默认分支后按北京时间 10:00、22:00 调度，也可在 **Actions → Airport entry monitor → Run workflow** 手动运行。
3. 监测使用仓库自带的 `GITHUB_TOKEN`。推送数据后，监测脚本所在工作流发送 `repository_dispatch` 触发部署。监测只监听定时和手动事件。两条工作流均可使用已有凭据，无需配置个人令牌。[GitHub 工作流触发规则](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow) · [repository_dispatch 权限](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event)

Dataset 省略了可选的 `license` 字段，数据许可由站点维护者确定。

## 本次改动文件

| 用途 | 文件 |
| --- | --- |
| 名录和首轮观测 | [airports.json](../data/airports.json)、[2026-12-10.json](../data/airport-status/2026-12-10.json)、[latest.json](../data/airport-status/latest.json)、[summary-30d.json](../data/airport-status/summary-30d.json)、[changelog.json](../data/airport-status/changelog.json) |
| 检测与测试 | [check-airports.mjs](../scripts/check-airports.mjs)、[check-airports.test.mjs](../scripts/check-airports.test.mjs) |
| 监测页面 | [机场入口监测.md](../docs/机场推荐/机场入口监测.md)、[AirportStatus.vue](../docs/.vuepress/theme/components/AirportStatus.vue)、[client.ts](../docs/.vuepress/client.ts) |
| 站内入口与目录 | [首页](../docs/index.md)、[主榜单](../docs/机场推荐/2026-07-21-15家机场横向对照.md)、[测评目录](../docs/reviews.md)、[官网入口汇总](../docs/机场推荐/2026机场官网入口汇总.md)、[homeAirports.ts](../docs/.vuepress/homeAirports.ts)、[airport-catalog.mjs](../scripts/airport-catalog.mjs) |
| 导航、结构化数据与审计 | [config.ts](../docs/.vuepress/config.ts)、[seo-audit.mjs](../scripts/seo-audit.mjs)、[internal-links-report.mjs](../scripts/internal-links-report.mjs)、[indexnow-urls.mjs](../scripts/indexnow-urls.mjs) |
| 自动任务 | [airport-monitor.yml](../.github/workflows/airport-monitor.yml)、[deploy.yml](../.github/workflows/deploy.yml) |
| 交付记录 | `reports/airport-monitor-2026-12-10.md` |
