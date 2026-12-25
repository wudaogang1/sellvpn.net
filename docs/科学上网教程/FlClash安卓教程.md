---
title: FlClash 安卓版教程｜安装、导入订阅和选节点
createTime: 2026/12/25 04:30:00
date: 2026-12-25T04:30:00.000Z
updateTime: 2026/12/25 04:30:00
permalink: /blog/flclash-android/
pageClass: flclash-guide flclash-android
tags:
  - Clash
  - 客户端教程
description: 用 Android 15 上的 FlClash 中文界面演示如何选 APK、粘贴 Clash 订阅、授权 VPN 和切换节点。通过连接详情的时间线核对网页走了哪条线路，也能排查分应用设置、更新订阅和停止连接。
---

第一次打开 FlClash，底部可能只有「仪表盘」「配置」「工具」。先[添加并选中配置](#import)，再找「代理」。已经切换了节点，想核对浏览器有没有用上它，可以直接看[连接详情里的时间线](#verify)。

<!-- more -->

客户端截图来自 **Android 15 模拟器**，拍摄于 2026 年 12 月 12 日，版本为 FlClash v0.9.5。演示配置中的 A、B、C 都走直连，用来观察选路变化。点图可放大。电脑用户请看 [FlClash 桌面版教程](/blog/flclash/)。

## 1. 下载 APK 并安装 {#install}

打开 [FlClash 官方发布页](https://github.com/concord-net/FlClash/releases/latest)，找 Android 一行，或展开 **Assets** 查看文件名。下面两张图是同一个安装包的两个下载入口，选一个即可。

多数新款安卓手机选 **ARMv8**，下载的文件名以 `android-arm64.apk` 结尾。如果设备只支持 32 位 ARM，选 ARMv7。x86_64 设备选 x64，对应文件名里的 amd64。拿不准时先查设备支持的架构，见 [项目的安卓安装包说明](https://github.com/concord-net/FlClash/blob/v0.9.5/README_zh_CN.md#下载)。

![FlClash 发布页 Android 栏中的 ARMv8 下载按钮](/images/client-guides/flclash/android/apk.webp)
![Assets 列表中名称以 android-arm64.apk 结尾的安装包](/images/client-guides/flclash/android/assets.webp)

在手机的「下载」里点刚才保存的 APK。核对应用名是 FlClash，点「安装」。如果系统先弹出安装来源提示，按下面的步骤检查。

::: details 提示「不允许安装来自此来源的未知应用」怎么办？

先看弹窗顶部显示的应用名称。图中是「内容下载管理器」，你的手机可能显示浏览器或文件管理器。

![Android 下载目录里的 FlClash 安装包](/images/client-guides/flclash/android/downloads.webp)
![Android 提示当前下载管理器没有安装权限，右下角是设置入口](/images/client-guides/flclash/android/source.webp)

确认 APK 来自项目发布页、弹窗中的应用也是你刚用来打开文件的应用，再点「设置」，为它临时开启 **允许来自此来源的应用**。回到安装窗口，确认名称是 FlClash，点「安装」。装好后可回到同一设置页关闭这项权限。

![Android 为打开 APK 的应用单独设置安装权限](/images/client-guides/flclash/android/permission.webp)
![安装确认框中的 FlClash 名称与安装按钮](/images/client-guides/flclash/android/install.webp)

:::

装好后点「打开」，阅读应用内的声明。如果接受其中的条款，点「同意」。

![Android 安装完成弹窗右下角的打开按钮](/images/client-guides/flclash/android/launch.webp)
![FlClash 首次启动的声明页面](/images/client-guides/flclash/android/terms.webp)

::: details 点了同意，下一步的「确定」还是灰色

图中版本会要求复述一段文字。请按自己屏幕上的原文填写，如果仍然点不了，逐句检查漏字、标点和多余的空格。

![复述声明弹窗，上框是原文，下框是输入位置](/images/client-guides/flclash/android/notice.webp)
![复述内容与屏幕原文一致，确定按钮变为蓝色](/images/client-guides/flclash/android/confirm.webp)

:::

## 2. 导入并选中订阅 {#import}

在服务商后台找到 **Clash 或 Clash Meta 订阅**，复制完整链接。留意自己点的是「复制订阅」还是「复制邀请链接」。两种地址都能粘贴到输入框里，但邀请链接通常只会打开注册页。

点底部 **配置**。列表为空时点中间的「添加配置」，已经有配置时点右上角的 **＋**。在弹出的菜单里选 **链接**。

![首次使用时，底部配置页中央的添加配置按钮](/images/client-guides/flclash/android/empty.webp)
![添加菜单中的链接选项，位于文件和自定义之间](/images/client-guides/flclash/android/link.webp)

在「从链接导入」窗口把地址粘贴到第二行 **链接**，保留问号后面的参数。第一行「名称」可以填便于辨认的备注。普通订阅把「age 私钥」留空。点右上角的 **✓**，回到列表点新配置，检查蓝勾是否在它右边。

![从链接导入窗口中的必填链接栏和右上角保存勾号](/images/client-guides/flclash/android/form.webp)
![名为 Demo.yaml 的远程配置右侧已有蓝勾](/images/client-guides/flclash/android/selected.webp)

图中的 `Demo.yaml` 是演示用的名称。你看到的可能是服务商名称。**这里的蓝勾只说明选中了哪份配置**，接下来还要启动服务。如果没有生成新卡片，先看导入报错，保留原来能用的配置。订阅链接可能含个人凭据，求助时请遮住完整地址和二维码。

## 3. 启动服务并确认 VPN 授权 {#start}

回到 **仪表盘**。状态为「未运行」时点右侧蓝色三角。手机可能先问是否允许发送通知。希望在通知栏看到服务状态时可以允许，这个弹窗只管通知。

![FlClash 仪表盘显示未运行，右侧蓝色三角用于启动](/images/client-guides/flclash/android/start.webp)
![Android 询问是否允许 FlClash 发送通知](/images/client-guides/flclash/android/notifications.webp)

看到 **网络连接请求** 时，核对发起方是 FlClash，确认你同意它建立 VPN 连接后再点「确定」。已经授权过的设备可能跳过这一步。回到仪表盘，确认状态变成绿色「运行中」，运行时长开始计时。

![Android 网络连接请求中显示 FlClash 要设置 VPN 连接](/images/client-guides/flclash/android/vpn.webp)
![FlClash 状态变为运行中，出站模式选中规则](/images/client-guides/flclash/android/running.webp)

先保留 **规则** 模式，方便稍后查看每个域名匹配了哪条规则。如果运行时长在增加，但上传和下载暂时都是 0，先主动打开一个新页面，再看连接记录。

## 4. 切换节点和测延迟 {#nodes}

点底部 **代理**。在可以手动选择线路的组里，点组名右边的小三角展开。图中「节点选择」原先用的是 A，点 **示例线路 B 的卡片主体**，蓝勾就会从 A 移到 B。

![代理页中节点选择组右侧的展开箭头](/images/client-guides/flclash/android/group.webp)
![当前蓝勾在 A，红框标出切换到 B 时要点的卡片区域](/images/client-guides/flclash/android/select.webp)

选好后看两个位置，组名下方应显示 B，B 的卡片上也有蓝勾。**点卡片角落的闪电只会测延迟**。想复测单条线路，点小闪电或已有的毫秒数。想测整个组，点组名旁边的闪电。

![切换完成后组名下方和蓝勾都指向示例线路 B](/images/client-guides/flclash/android/check.webp)
![代理组旁的闪电测整组，卡片右下角的闪电只测一条](/images/client-guides/flclash/android/latency.webp)

如果你的组名叫「自动选择」，点某条线路后也无法固定，先回到上一级，找允许手选的组。组名、层级和可选线路由订阅配置决定。

::: details 如何复测一条线路，按延迟排列全部节点？

点节点右下角的毫秒数可以单独复测。图中选中的是 B，数值为 967 ms，而 C 显示 927 ms。测出更低的数字后，蓝勾依然留在 B 上。

![示例线路 B 右下角的延迟数字可用于复测](/images/client-guides/flclash/android/results.webp)
![代理页右上角菜单中的排序入口](/images/client-guides/flclash/android/sorting.webp)

点右上角 **⋮ → 排序 → 延迟**。按延迟排好后，想用另一条线路仍要点它的卡片。

![排序选项里的延迟和名称](/images/client-guides/flclash/android/delay.webp)

:::

## 5. 从时间线确认实际线路 {#verify}

切换节点后，打开浏览器，访问一个刚才没有打开的网页，记住地址栏里的域名。马上切回 FlClash，点 **工具 → 请求 → 连接**，找刚才的域名。图中用 `example.com` 演示。实际排查时，请查你遇到问题的那个网站。

![工具页顶部的请求入口](/images/client-guides/flclash/android/requests.webp)
![请求页选中连接标签，列表中有两条 example.com 记录](/images/client-guides/flclash/android/connections.webp)

同一域名可能有多条记录。点刚建立的那一条，打开 **时间线**，从上往下看命中的规则、代理组和具体线路。图中这条请求命中 `Match`，交给「节点选择」组，最后选中「示例线路 B」。

![连接详情时间线显示 Match 规则指向节点选择，选中的线路为示例线路 B](/images/client-guides/flclash/android/route.webp)

再回头看第 4 步，A、B、C 三张卡片底下都写着 **Direct**。这份演示配置用直连来展示切换过程。时间线能确认请求选中了 B，图中的毫秒数无法说明某家服务商的节点速度，也不能证明出口 IP 发生了变化。

| 看到的结果 | 接下来检查什么 |
| --- | --- |
| 有记录，显示 DIRECT | 这次请求走了直连。看它命中了哪条规则，换一个按配置应走代理的域名复查。 |
| 有记录，显示的组和刚才不同 | 回到「代理」，展开时间线里实际命中的组，检查它当前选了什么。 |
| 找不到刚才的域名 | 新开一个页面再观察。仍无记录时，检查浏览器是否被[分应用设置](#apps)排除。 |
| 线路符合预期，页面仍打不开 | 用同一浏览器、同一网址，只换一条线路再试，记录网站报错和时间。 |

## 6. 同步订阅或更换地址 {#sync}

**地址没变，只想获取新节点**。打开「配置」，长按对应的远程配置卡片，点 **同步**。完成后确认蓝勾仍在这份配置上，再到「代理」查看节点列表。

![长按远程配置卡片后，菜单中显示同步选项](/images/client-guides/flclash/android/sync.webp)

**服务商重置了订阅地址**。长按配置，选 **编辑**，把新链接贴到 URL 栏，点右上角的勾号保存。

![远程配置的长按菜单中选择编辑](/images/client-guides/flclash/android/edit.webp)
![配置编辑页中的 URL 栏、自动更新开关和以分钟计的间隔](/images/client-guides/flclash/android/auto.webp)

图中的自动更新间隔是 **1440 分钟，即 24 小时**。这个设置决定多久重新获取配置。想马上拿到新节点，可以手动同步。点代理组的闪电只会测试已有线路。

如果旧配置仍可用，也可以先点配置页右上角的「＋」，把新地址作为另一份配置添加。切换到新配置并验证成功，再处理旧的。

![已有订阅时配置页右上角的加号可以添加第二份配置](/images/client-guides/flclash/android/add-next.webp)

## 7. 检查分应用代理 {#apps}

如果浏览器有连接记录，另一个应用却一直没有，打开 **工具 → 访问控制**，先读页面底部的说明。如果显示「应用访问控制已关闭」，可以跳过这项检查。只有想按应用限制 VPN 范围时才需要点「开启」。

![安卓工具页内的访问控制入口](/images/client-guides/flclash/android/tools.webp)
![应用访问控制已关闭，底部右侧是开启按钮](/images/client-guides/flclash/android/enable.webp)

已经开启时，点右上角 **⋮ → 设置**。注意「白名单」和「黑名单」里勾选同一个应用，效果正好相反。

![应用访问控制右上角的三点菜单](/images/client-guides/flclash/android/options.webp)
![菜单中的设置入口显示当前使用黑名单模式](/images/client-guides/flclash/android/settings.webp)

- **白名单模式**只允许勾选的应用进入 VPN。漏选浏览器时，先把它勾上。
- **黑名单模式**会把勾选的应用排除在 VPN 外。要让浏览器进入 VPN，就把它从勾选列表移除。

![应用访问控制的设置菜单，显示白名单模式和黑名单模式](/images/client-guides/flclash/android/whitelist.webp)
![白名单模式下勾选应用，底部提示只允许选中应用进入 VPN](/images/client-guides/flclash/android/save.webp)

图中用模拟器里的 Search 演示勾选位置，操作停在保存之前。请按自己的应用名称选择，确认底部提示与预期一致，再点右上角 **✓**。重新连接后用该应用打开新页面，到「请求」里复查。

## 8. 停止连接 {#stop}

在仪表盘点蓝色 **暂停** 按钮，等状态变成「未运行」、按钮变回三角。下次使用时可以直接启动，已保存的配置不用重新导入。

![FlClash 运行中，蓝色暂停按钮用于停止服务](/images/client-guides/flclash/android/stop.webp)
![FlClash 停止后状态恢复为未运行，按钮变回三角形](/images/client-guides/flclash/android/stopped.webp)

## 常见问题 {#faq}

### 导入时提示格式错误怎么办？

先检查复制的是 Clash 订阅、单个节点分享链接，还是登录页地址。若后台分别提供「Clash」和「V2Ray」，重新复制 Clash 那一项。只有 V2Ray 订阅时，也可以参考 [v2rayNG 安卓教程](/blog/v2rayng/)。

### 同步失败要删除旧配置吗？

保留能用的配置。先核对订阅是否到期、链接有没有重置。地址变更后，按[添加配置](#import)的步骤另建一份，验证新地址可以正常获取节点再切换。

### 应用被排除和网站直连怎么区分？

先查[连接详情](#verify)。域名出现在列表里并显示 DIRECT，说明 FlClash 处理了这次请求，并按规则选择直连。应用被排除时，它的请求通常不会出现在这里。仅凭一条缺失的记录还不能下结论，最好用同一个网址在两个应用中分别新建连接，再核对访问控制名单。
