# 静态资源与站点维护报告

六项维护已完成。以下数字以本轮开始时工作区的 `docs/.vuepress/public/` 为基线，按文件字节数统计。

## 删除清单

下表路径均相对于 `docs/.vuepress/public/`。快狸测评目前使用的带日期凭证和套餐截图均已保留。

| 未引用文件 | 删除字节数 |
| --- | ---: |
| `cover-airport-test-2026.jpg` | 106,756 |
| `flybit.jpg` | 96,588 |
| `jilianyun.png` | 44,807 |
| `plume.svg` | 1,149 |
| `u1s11.png` | 180,450 |
| `u1s12.png` | 188,843 |
| `images/kuaili/clients.webp` | 33,408 |
| `images/kuaili/coupon-annual.webp` | 23,376 |
| `images/kuaili/coupon-monthly.webp` | 22,410 |
| `images/kuaili/coupon-reset.webp` | 14,596 |
| `images/kuaili/coupon-standard-annual.webp` | 22,974 |
| `images/kuaili/nodes.webp` | 24,400 |
| `images/kuaili/plans-all.webp` | 36,584 |
| `images/kuaili/plans.webp` | 27,138 |
| **14 个文件合计** | **823,479** |

## 两张在用截图的无损替换

| 删除的 PNG | 新 WebP | 原字节数 | 新字节数 | 节省字节数 |
| --- | --- | ---: | ---: | ---: |
| `weituyun1.png` | `weituyun1.webp` | 193,932 | 86,250 | 107,682 |
| `weituyun2.png` | `weituyun2.webp` | 211,967 | 97,660 | 114,307 |

两图均为 960 × 608，已解码并逐像素比较 RGBA。删除和转换共节省 **1,045,468 字节**。Clash Mi 的五张本地截图新增 185,091 字节，响应头文件新增 182 字节。最终 `public/` 从 120 个文件、7,330,900 字节变为 112 个文件、6,470,705 字节，**净省 860,195 字节**。

## 其他改动文件

| 用途 | 文件 |
| --- | --- |
| 联盟主机与识别规则 | [affiliate-hosts.mjs](../docs/.vuepress/affiliate-hosts.mjs)、[config.ts](../docs/.vuepress/config.ts)、[Layout.vue](../docs/.vuepress/theme/layouts/Layout.vue)、[postbuild-seo.mjs](../scripts/postbuild-seo.mjs)、[seo-audit.mjs](../scripts/seo-audit.mjs) |
| 图片本地化与尺寸 | [Clash Mi 教程](<../docs/科学上网教程/clsh MI.md>)、[local-image-dimensions.mjs](../docs/.vuepress/local-image-dimensions.mjs)、[Clash Mi 图片目录](../docs/.vuepress/public/images/clashmi/) 中的 `cover-clashmi.png`、`main-screen.png`、`add-profile.png`、`profile-list.png` 和 `connect.png` |
| 静态资源维护 | [unused-public-assets.mjs](../scripts/unused-public-assets.mjs)、[唯兔云测评](../docs/机场测评/唯兔云.md)、[generate-topic-covers.mjs](../scripts/generate-topic-covers.mjs)。封面生成器已去掉退役的测速封面输出项 |
| 主内容地标 | [NotFound.vue](../docs/.vuepress/theme/layouts/NotFound.vue)、[client.ts](../docs/.vuepress/client.ts)，以及上表的布局、后处理和审计脚本 |
| 发布与维护说明 | [_headers](../docs/.vuepress/public/_headers)、[README.md](../README.md)、本报告 |

## 验证与发布

- 联盟清单保留原 21 项，新增 14 个域名和 8 个裸 IP。38 家监测对象均可通过主机名识别。四处判断共用一个模块。
- 5 张 Clash Mi 图片与下载原件字节一致。HTML 内的本地图片地址、宽度和高度均已核对。
- 全部 78 个 HTML 各有一个主内容地标，包含 4 个集合页、404 页和 8 个静态跳转页。Chrome 直接访问和站内切换验证通过。
- 构建和 SEO 审计通过，核对了 65 个内容路由和 112 个公共资源。清理后复扫为 0 个未引用文件。
- `_headers` 已复制到产物根目录。基础安全头适用于静态响应，`/assets/*` 设置一年不可变缓存。[Cloudflare Pages 响应头说明](https://developers.cloudflare.com/pages/configuration/headers/)
- 本轮新增 0 条 301，未推送。五张外链图片均已取得，无需补图。线上响应头可在部署后抽查首页和一个带指纹的资源。
