---
title: v2rayNG 安卓版教程｜导入订阅和检查连接
createTime: 2026/12/22 09:02:00
date: 2026-12-22T09:02:00.000Z
updateTime: 2026/12/25 06:45:00
permalink: /blog/v2rayng/
pageClass: v2rayng-guide
tags:
  - 客户端教程
  - 科学上网入门
description: 用 Android 15 模拟器实拍 v2rayNG 2.3.15 中文界面，演示如何选择 APK、添加订阅分组、更新节点、授权 VPN 和切换线路。对照两次网页请求，排查分组为空、延迟显示 -1 ms 和应用走直连的问题。
---

在 v2rayNG 里填完订阅地址，回到首页却一条节点也没有？如果顶部已经有了刚才填写的分组名，点进这个分组，再点右上角的**三点菜单 → 更新订阅**。这次实测中，保存分组后列表仍然是空的，更新后才出现两条线路。

<!-- more -->

已经装好客户端，可以从[添加订阅分组](#import)开始。看到节点却连不上，先看[节点左边的竖线](#test)，再做[连接检查](#connect)。想确认浏览器有没有跟着换线，可以看[两次网页请求的对照](#verify)。电脑用户请看 [v2rayN 桌面版教程](/blog/v2rayn/)。

以下画面于 2026 年 12 月 25 日在 **Android 15 模拟器**上实拍，使用 [v2rayNG 2.3.15](https://github.com/2dust/v2rayNG/releases/tag/2.3.15) 中文版。红色编号标出操作位置，绿色框标出要核对的内容。点图可放大。图里的订阅和线路在本地搭建，请用自己的订阅地址。

## 1. 选择并安装 APK {#install}

<span id="安装并准备订阅"></span>打开 [v2rayNG 官方发布页](https://github.com/2dust/v2rayNG/releases/latest)，核对顶部的 **2dust / v2rayNG**，往下滑到 **Assets**。如果文件列表收起来了，点一下旁边的小三角。截图中这台设备用的是标准版 `v2rayNG_2.3.15_arm64-v8a.apk`。

![在 GitHub 发布页核对 2dust 的 v2rayNG 仓库和本次实拍版本](/images/client-guides/v2rayng/release.webp)
![在 Assets 中找到标准版 arm64-v8a 和 universal 两个 APK](/images/client-guides/v2rayng/assets.webp)

| 设备架构 | 对应的文件名结尾 |
| --- | --- |
| 64 位 ARM 手机 | `arm64-v8a.apk` |
| 32 位 ARM 设备 | `armeabi-v7a.apk` |
| x86 或 x86_64 设备 | `x86.apk` 或 `x86_64.apk` |
| 拿不准架构 | `universal.apk`，下载体积较大 |

同一个文件名下面常有一行多了 `.sig`，那是签名文件。安装时选以 **.apk** 结尾的那一行。已经装了 F-Droid 版，升级前可以对照[项目的安装包说明](https://github.com/2dust/v2rayNG/wiki/Release-files-introduction-for-Android)确认版本。

在手机的「下载」里打开 APK，核对弹窗里的应用名是 **v2rayNG**，点「安装」。

![Android 下载目录里的 v2rayNG 2.3.15 ARM64 安装包](/images/client-guides/v2rayng/downloads.webp)
![Android 安装弹窗中的 v2rayNG 名称和安装按钮](/images/client-guides/v2rayng/install.webp)

::: details 点了 APK，手机提示不允许安装来自此来源的未知应用

先核对文件来源。图中用「内容下载管理器」打开 APK，系统询问是否允许它安装应用。如果你从浏览器打开文件，弹窗里可能显示浏览器的名字。

确认是刚才打开文件的应用，再点「设置」，临时开启 **允许来自此来源的应用**。返回安装窗口继续。安装完成后可回到同一处关闭这项权限。

![内容下载管理器提示未获安装权限，右下角是设置](/images/client-guides/v2rayng/install-alert.webp)
![安装未知应用页面中只给当前来源授权的开关](/images/client-guides/v2rayng/permission.webp)

:::

安装完成后点「打开」。如果希望在通知栏看到服务状态，可以允许发送通知。首次启动连接时，Android 还会单独询问 VPN 权限。

![v2rayNG 安装完成后右下角的打开按钮](/images/client-guides/v2rayng/open.webp)
![Android 首次询问是否允许 v2rayNG 发送通知](/images/client-guides/v2rayng/notification.webp)

## 2. 添加订阅分组 {#import}

<span id="添加分组并获取节点"></span>在服务商后台选 **V2Ray 订阅**，复制完整地址，保留问号后面的参数。使用[本站订阅](/free/)时也选 **V2Ray**。如果只有 Clash YAML 配置，可以看 [FlClash 安卓版教程](/blog/flclash-android/#import)。

首页标题是「配置项」。点**左上角三条横线**，在侧栏选 **订阅分组**。如果你拿到的是单条节点链接，可以直接用首页右上角的加号导入，操作见本节末尾。

![v2rayNG 初次打开的空白配置项页，左上角是侧栏菜单](/images/client-guides/v2rayng/home.webp)
![侧栏第一项是订阅分组](/images/client-guides/v2rayng/menu.webp)

看到列表里的 `Default` 后，点 **订阅分组页右上角的 ＋**。第一行「备注」填一个能认出来的名字，例如 `NG-Demo`。第二行虽然写着「URL（可选）」，但要从网上更新节点，这里就得粘贴订阅地址。留空只会建一个本地分组。

![订阅分组页面中加号位于圆形更新箭头的左边](/images/client-guides/v2rayng/groups.webp)
![新分组表单中的备注和 URL 输入位置](/images/client-guides/v2rayng/form.webp)

保持 **启用更新** 打开，先留空「别名正则过滤」。点右上角 **✓** 保存。确认列表里出现新分组，再点左上角箭头回到首页。

![演示分组填好地址并保持启用更新，右上角打勾保存](/images/client-guides/v2rayng/filled.webp)
![保存后 NG-Demo 出现在 Default 下方，左上角可返回首页](/images/client-guides/v2rayng/saved.webp)

图里的 `10.0.2.2` 只供模拟器访问本机。实际使用请复制服务商提供的 HTTPS 地址。分组列表会直接显示链接，给别人发截图前，记得遮住完整地址和二维码。

::: details 手里只有一条节点链接，怎么从剪贴板导入？

单条节点链接常以 `vless://`、`vmess://`、`trojan://`、`ss://` 或 `socks://` 开头。复制链接后回到「配置项」，有多个分组时先选 **Default**。点右上角 **＋ → 从剪贴板导入**。如果拿到的是节点二维码，可以从同一菜单选「扫描二维码」。

![配置项页点加号后，扫描二维码下方是从剪贴板导入](/images/client-guides/v2rayng/clipboard.webp)
![导入单条分享链接后 Default 旁显示 1，底部提示导入 1 个配置](/images/client-guides/v2rayng/single-node.webp)

这里单独导入了演示线路 A。看到「导入 1 个配置」就可以直接[测试节点](#test)。单条分享链接没有提供订阅地址，服务商以后换了这条线路，需要重新获取链接。

:::

## 3. 更新订阅，让节点出现在首页 {#update}

这次保存后，首页仍停在 **Default**。点顶部的 **NG-Demo**，确认浅色底移到新分组，再点右上角的**三个点**。

![返回配置项页后 Default 仍被选中，点右侧 NG-Demo](/images/client-guides/v2rayng/empty-group.webp)
![NG-Demo 已选中但列表仍为空，点右上角三点菜单](/images/client-guides/v2rayng/selected-group.webp)

点菜单最下面的 **更新订阅**。这次底部提示「已更新 2 个配置」，分组名旁多了数字 **2**，列表中出现 A 和 B。提示很快就会消失，可以看分组旁的数字和下面的节点名。

![在配置项页的菜单底部选择更新订阅](/images/client-guides/v2rayng/update-menu.webp)
![更新完成后 NG-Demo 显示两条记录，底部显示已更新 2 个配置](/images/client-guides/v2rayng/updated.webp)

**更新后还是空的？** 先确认选中了正确的分组，再清空首页搜索词。回到「订阅分组」点铅笔，检查地址有没有误填成登录页或邀请链接，「启用更新」是否打开，以及「别名正则过滤」有没有把节点全滤掉。

## 4. 测试节点，认准左侧竖线 {#test}

点右上角的**三点菜单 → 测试真连接延迟**。菜单里上一项「测试 TCP 延迟（TCPing）」只测建立 TCP 连接花了多久。这里要看节点能否完成一次 HTTP 请求，选下面那一项。

![在测试 TCP 延迟下方选择测试真连接延迟](/images/client-guides/v2rayng/test-menu.webp)
![A 的结果是 32 ms，B 显示 -1 ms，左侧选中标记仍停在 B](/images/client-guides/v2rayng/test-result.webp)

看第二张图，A 右边是绿色 **32 ms**，B 是红色 **-1 ms**。拍这张图时，我特意停掉了 B。两条配置都能从订阅里读出来，但只有 A 完成了这次测试。

再看最左边，**竖线还停在 B 旁边**。测试结束后，点一下 A 的名称或整行空白处，确认竖线移到 A 左边。右侧的三个图标分别用于分享、编辑、删除，选节点时不用点它们。

## 5. 启动 VPN，检查当前连接 {#connect}

<span id="启动-vpn-并验证连接"></span>点右下角的 **三角形**。第一次启动时，Android 会弹出「网络连接请求」。核对发起应用是 **v2rayNG**，阅读提示，确认愿意让它建立 VPN 连接后再点「确定」。已经授权过的手机可能直接启动。

![竖线已移到演示线路 A 左侧，点右下角灰色三角形启动](/images/client-guides/v2rayng/selected.webp)
![Android 网络连接请求中显示 v2rayNG 和确定按钮](/images/client-guides/v2rayng/vpn-prompt.webp)

看到「启动服务成功」后，右下角会变成橙色方块。点左下角写着 **「已连接。点击检查连接。」** 的状态栏，等「测试中」变成结果。

![服务启动成功后右下角变成橙色停止按钮，左下角可以检查连接](/images/client-guides/v2rayng/running.webp)
![底部显示连接成功，当前连接检查的延时为 507 ms](/images/client-guides/v2rayng/result-a.webp)

这次底部显示「连接成功：延时 507 ms」，A 那一行仍是 32 ms。列表保留了启动前的测试结果，底部是刚刚单独发起的检查。**两个数字不用相等**，也不能据此推算下载速度。现在打开浏览器，访问一个无需登录、平时会用到的页面，确认新内容能加载。

## 6. 换一条线路，验证新请求 {#verify}

我在本地重新启动了 B，再点**三点菜单 → 测试真连接延迟**。这次 B 从 `-1 ms` 变成了 `35 ms`，竖线还在 A 左边。碰到一次失败，先复测，别急着点菜单里的「删除无效配置」。

保持服务运行，点 B 这一行。这个版本会重新启动服务。等竖线移到 B、底部重新显示「已连接」，再点一次底部的连接检查。

![恢复演示线路 B 后复测得到 35 ms，点击 B 切换](/images/client-guides/v2rayng/retest.webp)
![竖线移到 B，服务重新启动后可以再次检查连接](/images/client-guides/v2rayng/switch-b.webp)

**换线后，浏览器也跟着换了吗？** 屏幕上可能还显示着切换前加载的内容。重新加载同一个页面，或者打开一个新页面。能打开网页说明这次访问成功。要核对具体走了哪条线路，还需要能区分线路的请求记录。

为此，我做了一个只在这次演示里可用的测试页。哪条线路收到请求，页面就显示它的名字，并给这次请求编号。用模拟器的浏览器打开同一地址，第一次是 **A · 001**，切换后再打开是 **B · 002**。服务端记录也按这个顺序出现了两次请求。

![切换前，模拟器浏览器的本地测试页记录到演示线路 A 的请求 001](/images/client-guides/v2rayng/page-a.webp)
![切换后，再次访问同一页面，收到请求 002 的是演示线路 B](/images/client-guides/v2rayng/page-b.webp)

::: details 这组截图是怎么验证的？需要照着改测试地址吗？

日常使用保留原来的测试地址即可。为了让两次请求可以核对，我在本机运行了两条只响应演示请求的线路。延迟测试访问 `check.test`，服务端收到请求后返回 HTTP 204。浏览器另开 `192.0.2.1`，读取线路名和请求编号。两个地址都只用于这次实验。

第一次试拍时，手机已经出现 VPN 钥匙图标，但浏览器打不开测试页。查看客户端日志，发现这次访问匹配了直连规则。给这两个测试目标单独指定代理后，才在 A 和 B 上分别收到了请求。

![模拟器为两处本地测试目标添加的专用路由规则](/images/client-guides/v2rayng/routes-active.webp)
![演示环境的真连接延迟测试 URL 指向本机的测试服务](/images/client-guides/v2rayng/advanced.webp)

这组结果只验证了模拟器中指定请求的走向。图里的毫秒数不能拿来比较不同服务商的速度，其他网站和应用也可能匹配不同规则。

:::

用完后，点右下角的 **橙色方块**。左下角恢复「未连接」、按钮变回三角形，就已停止服务。B 左侧的竖线和上次的测试数字仍会保留。

![B 的当前连接检查成功，点右下角橙色方块停止](/images/client-guides/v2rayng/result-b.webp)
![服务停止后出现未连接和灰色三角形，B 的选中标记仍在](/images/client-guides/v2rayng/stop.webp)

## 7. 下次更新，沿用原分组 {#refresh}

服务商新增节点后，回「配置项」选原分组，点**三点菜单 → 更新订阅**。我给同一个订阅加了一条线路 C，再次更新后，分组旁的数字从 2 变成了 3。A、B 都在，第三行多了 C。

![选中已有的 NG-Demo 分组，再次点菜单中的更新订阅](/images/client-guides/v2rayng/refresh.webp)
![同一订阅更新后出现演示线路 C，分组总数变为 3](/images/client-guides/v2rayng/new-node.webp)

::: details 想看上次更新时间，或者让它定时更新

从左上角菜单进入「订阅分组」，地址下方可以看到上次更新的时间。点对应分组右侧的 **铅笔**，保持「启用更新」打开，再单独开启 **启用自动更新**。

![订阅分组页显示最近一次更新的时间，铅笔图标用来编辑分组](/images/client-guides/v2rayng/edit-group.webp)
![自动更新开关已打开，间隔以分钟为单位，右上角打勾保存](/images/client-guides/v2rayng/auto-on.webp)

间隔单位是**分钟**。图中的 `1440` 是一天，想每 12 小时更新一次就填 `720`。点右上角 **✓** 保存。如果刚收到服务商的节点变更通知，可以直接在首页手动更新一次。

:::

## 8. 常见问题 {#faq}

### 浏览器能打开，只有某个应用不行 {#apps}

<span id="常见问题"></span>点左上角菜单里的 **分应用设置**。如果「启用分应用」关着，列表里的勾选暂时不起作用。如果开着，再看「绕行模式」。右上角的 **ⓘ** 可以随时查看说明。

![分应用设置顶部的启用分应用、绕行模式和说明入口](/images/client-guides/v2rayng/apps.webp)
![应用内说明列出常规模式和绕行模式下勾选应用的不同含义](/images/client-guides/v2rayng/apps-info.webp)

| 启用分应用后 | 想让这个应用使用代理 | 想让这个应用直连 |
| --- | --- | --- |
| 绕行模式关闭 | 勾选 | 取消勾选 |
| 绕行模式开启 | 取消勾选 | 勾选 |

改完后停止服务再启动，重新打开目标应用试一次。如果分应用设置没问题，再到「路由设置」检查目标域名有没有匹配直连规则。

### 所有节点都显示 -1 ms，要全部换掉吗？

先保留现有配置。断开服务，确认手机本身能上网，再换 Wi-Fi 或移动数据复测。如果之前改过「设置 → 进阶设置 → 真连接延迟测试 URL」，也检查一下测试地址。所有节点共用同一个测试目标，目标没有响应时，整组都可能测不出结果。

### 锁屏后断开，怎么判断是哪一步出了问题？

解锁后先回「配置项」看左下角。如果变成「未连接」，检查手机的应用电池管理是否限制了 v2rayNG 后台运行，以及其他 VPN 应用是否接管了连接。如果仍是「已连接」，先点底部检查当前连接，再用刚才失败的应用发起一次新请求。
