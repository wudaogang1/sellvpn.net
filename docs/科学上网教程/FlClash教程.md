---
title: FlClash 桌面版教程｜导入订阅与验证线路
createTime: 2026/12/22 09:04:00
date: 2026-12-22T09:04:00.000Z
updateTime: 2026/12/25 05:20:00
permalink: /blog/flclash/
pageClass: flclash-guide
cover: /images/client-guides/flclash/mac/overview.webp
tags:
  - Clash
  - 客户端教程
description: 用 macOS 版 FlClash v0.9.5 截图带你添加 Clash 订阅、选节点、配置系统代理和查看请求记录。附 Windows、macOS、Linux 安装包选择，以及同步失败、切换节点后网页仍走原线路的检查方法。
---

在 FlClash 里，**配置**页的蓝勾表示你选了哪份订阅，**代理**页的蓝勾表示你在某个组里选了哪条线路。想知道浏览器打开的网页究竟走了哪条线路，还要看「请求」里的连接记录。

<!-- more -->

<span id="android-手机"></span>客户端截图来自 **macOS 版 FlClash v0.9.5**，点图可放大。Windows 和 Linux 用户可以先按系统选择安装包，再对照按钮名称操作。手机用户请看 [FlClash 安卓版教程](/blog/flclash-android/)。

已经装好软件，可以直接[导入订阅](#import)。已有配置的读者可以跳到[换节点](#nodes)、[查实际线路](#verify)或[更新订阅](#sync)。

![FlClash 桌面版左侧的三个入口，依次标出配置、代理和仪表盘](/images/client-guides/flclash/mac/overview.webp)

## 1. 选对电脑安装包 {#install}

<span id="下载适合设备的安装包"></span>打开 [FlClash 官方发布页](https://github.com/concord-net/FlClash/releases/latest)，展开 **Assets**。文件名里的 `amd64` 对应 x64，Intel 和 AMD 的 x64 处理器都用这一版。ARM 电脑选 `arm64`。下图截自 v0.9.5 发布页，下载时按文件名后半段找对应的包。

![发布页中标出的 macos-arm64.dmg 和 windows-amd64-setup.exe 两个文件](/images/client-guides/flclash/download/installers-window.webp)

### Windows

在「设置 → 系统 → 系统信息」里找 **系统类型**。如果写着「基于 x64 的处理器」，选 `windows-amd64-setup.exe`。如果写着「基于 ARM 的处理器」，选 `windows-arm64-setup.exe`。下载后运行安装程序。选了便携版 ZIP 的话，先把整个文件夹解压，再从里面启动。

### macOS

点苹果菜单里的「关于本机」。看到 Apple M 系列芯片时，选 `macos-arm64.dmg`。看到 Intel 处理器时，选 `macos-amd64.dmg`。打开 DMG，把 FlClash 拖进「应用程序」，以后从那里启动。

### Linux

在终端运行 `uname -m` 查看架构。`x86_64` 选 amd64，`aarch64` 选 arm64。Ubuntu、Debian 用户可用系统的软件安装器打开对应的 `.deb`，Fedora 用户选 `.rpm`。选择 AppImage 时，先在文件属性中允许它作为程序执行。

系统要求和安装方式可查 [v0.9.5 官方平台说明](https://github.com/concord-net/FlClash/blob/v0.9.5/README_zh_CN.md#下载)。电脑上的版本与图中不同，可以在「工具 → 关于」核对。

::: details 菜单是英文，怎样切换成简体中文？

点左侧的 **Tools**，选图中 A 处的 **Language**，在下拉菜单选「中文简体」。B 处的「常规」用于调整启动选项。

![工具页中 A 标出语言，B 标出常规设置](/images/client-guides/flclash/mac/tools-settings.webp)

![工具页语言菜单最下方的中文简体选项](/images/client-guides/flclash/mac/tools-language.webp)

:::

## 2. 从链接导入订阅 {#import}

<span id="从链接导入订阅"></span>在服务商后台点 **复制 Clash 订阅** 或 **Clash Meta**。如果刚才点的是「复制邀请链接」，回去重选。邀请链接打开的是注册页，FlClash 无法把它当作配置读取。

<span id="电脑端-以-macos-版-0-9-5-为例"></span>打开左侧 **配置**。列表为空时点「添加配置」。已经有其他订阅时，点右上角的 **＋**，先保留正在使用的那份。

![FlClash 配置页左侧入口和已有配置时右上角的加号](/images/client-guides/flclash/mac/profile-add.webp)

在菜单中选 **链接**。如果收到的是下载到电脑上的 YAML 文件，选「文件」。以后想一键同步服务商发布的新节点，优先用链接导入。

![配置页右上角的添加菜单，链接位于文件和自定义之间](/images/client-guides/flclash/mac/profile-link.webp)

在第二行 **链接** 里粘贴完整地址，保留问号及其后面的参数。给第一行取个容易辨认的名称，例如「家用线路」。普通订阅可以留空「age 私钥」，然后点 **提交**。订阅地址可能包含个人凭据，发截图求助前请遮住完整地址和二维码。

![从链接导入窗口中第二行是必填的链接，右下角是提交按钮](/images/client-guides/flclash/mac/profile-submit.webp)

回到列表，按名称找到刚加的配置，点它的卡片。**确认蓝勾跟着移过来了**。如果后面看到的还是原来那批节点，先回这里检查。

![配置卡片右侧的蓝勾表示 FlClash 正在使用这份配置](/images/client-guides/flclash/mac/profile-check.webp)

## 3. 测延迟，再选节点 {#nodes}

点左侧 **代理**，展开能手动选择的组。下图是在全局模式下拍的，组名为 `GLOBAL`。使用规则模式时可能有「节点选择」「流媒体」等多个组，名称由订阅决定。刚导入还看不到分组时，先检查配置蓝勾，再到[仪表盘启动服务](#start)。

点**组名旁的闪电**可以测整组。只想复测一条，点那张卡片右下角的闪电或毫秒数。看到「超时」时，先试另一条，再回头复测。

![代理页组名旁的闪电测试整组，卡片右下角的 130 ms 可以单独复测](/images/client-guides/flclash/mac/proxy-test.webp)

**要切换线路，点卡片上半部的名称。** 看下面这张图，左上角测出了 122 ms，蓝勾却在左下方的 244 ms 上。此时选中的是 244 ms 那条。想换到第一条，就点第一张卡片的名称，看蓝勾是否移到右上角。

![左上第一条为 122 ms，当前蓝勾在另一条 244 ms 的节点上](/images/client-guides/flclash/mac/proxy-pick.webp)

延迟反映这次测试请求等了多久。要比较两条线路看视频是否流畅，可以用相同画质、相同时间段对照，具体做法见[机场测速方法](/posts/airport-speed-test-method-2026/)。

::: details 节点太多，怎样按延迟排序？

先测完整组，点代理页右上角 **⋮**，选择 **排序 → 延迟**。排序后再看蓝勾，别把排在第一位的节点当成当前节点。

![FlClash 代理页右上角搜索图标旁的三点菜单](/images/client-guides/flclash/mac/proxy-more.webp)

![代理页菜单里的排序入口](/images/client-guides/flclash/mac/proxy-sort.webp)

![排序子菜单中的延迟选项](/images/client-guides/flclash/mac/proxy-delay.webp)

:::

## 4. 启动服务并设置系统代理 {#start}

<span id="启动服务并切换节点"></span>打开 **仪表盘**，先读状态。只有在「未运行」时才点蓝色启动按钮。图里已经显示绿色「运行中」，蓝色按钮也变成了暂停符号，再点一次会停止服务。

![仪表盘状态已是运行中，右侧蓝色按钮此时用于暂停](/images/client-guides/flclash/mac/dashboard-start.webp)

### 先选出站模式

第一次使用建议点 **规则**。图里蓝色高亮的是「全局」，红框指向要切换的「规则」。从全局切回规则后，回「代理」看一下实际会用到的组，之前在 GLOBAL 里选的节点可能只对全局模式生效。

![仪表盘出站栏有规则、全局和直连三项，图中蓝色高亮为全局](/images/client-guides/flclash/mac/dashboard-mode.webp)

- **规则**按配置逐条匹配请求，同一个浏览器打开的两个网站可能走不同线路。
- **全局**把进入 FlClash 的流量交给 GLOBAL 组。浏览器如果没把请求交给 FlClash，切成全局也解决不了。
- **直连**让进入客户端的请求直接连接目标。临时排查后记得切回原来的模式。

### 再选系统代理或虚拟网卡

只想让跟随系统代理的浏览器使用 FlClash，可以先记下电脑原来的代理设置，打开图中 **A 系统代理**，保持 **B 虚拟网卡** 关闭。下图演示的是另一种状态，B 已开启，A 关闭。看清开关位置后按自己的用途选择。

![系统代理在左、虚拟网卡在右，截图中虚拟网卡开启而系统代理关闭](/images/client-guides/flclash/mac/dashboard-network.webp)

浏览器能用，某个应用始终没有记录时，先查它是否单独设置了代理。确实需要接管不跟随系统代理的应用时，再考虑 **虚拟网卡（TUN）**。它可能需要系统授权。排查时每次只改一个开关，便于判断是哪项改变了连接。

## 5. 核对网页的实际线路 {#verify}

在浏览器里打开你想验证的网页，记下域名，立刻回到 **请求 → 连接**。如果有好几条同域名记录，优先看新建的那条。下图隐藏了请求内容，红框标出「连接」和「DNS」两个入口。

![FlClash 左侧请求入口和连接、DNS 两个标签，具体请求记录已隐藏](/images/client-guides/flclash/mac/request-tabs.webp)

比如你在「节点选择」里从 A 换到了 B，某个视频网站却没变化。打开这次连接的详情，先看它匹配到的组，再看最终线路。

| 连接记录 | 下一步 |
| --- | --- |
| 显示 DIRECT | 这次是直连。先看是否选了直连模式，再核对这个域名的规则。 |
| 命中「流媒体」组，最终走 A | 到「代理」展开「流媒体」组，检查它是否单独指定了 A。 |
| 命中「节点选择」，最终走 B | 这条新连接已经切到 B。如果网页仍报错，记录报错内容，用另一条线路访问同一个网址作对照。 |
| 没找到这次请求 | 先关掉原标签页再重新打开，排除缓存和旧连接影响。检查浏览器的代理扩展及系统代理开关。 |

如果浏览器提示域名解析失败，再查看 **请求 → DNS** 里对应的查询。浏览器缓存或独立的 DNS 设置都会影响这里能看到的记录。仅凭 DNS 列表为空，无法判断节点是否可用。

## 6. 同步订阅与更新软件 {#sync}

<span id="更新后没有新节点怎么办"></span>**原地址没变，想获取最新节点**。在「配置」里右键点击对应的远程配置，选 **同步**。确认没有报错，再到「代理」看看新增的线路。点闪电只会复测列表里已有的节点。

![右键点击远程配置卡片后，菜单中的同步选项](/images/client-guides/flclash/mac/profile-sync.webp)

**服务商重置了地址**。右键点配置，选 **编辑**，替换 URL 并保存，再同步。如果旧地址还能用，可以先[把新地址另存为一份配置](#import)，验证成功后再清理旧的。

![配置卡片的右键菜单中，第一项编辑可修改订阅地址](/images/client-guides/flclash/mac/profile-edit.webp)

::: details 怎样查看 FlClash 版本并更新软件？

打开「工具」，滚动到「其他」，点 **关于**。

![点击左侧工具，在其他栏目里选择关于](/images/client-guides/flclash/mac/about-entry.webp)

核对图标下方的版本号，需要升级时点 **检查更新**。订阅服务商增加了节点时，只需要同步配置。

![关于页的客户端版本 v0.9.5 和检查更新按钮](/images/client-guides/flclash/mac/about-version.webp)

:::

## 7. 停用并恢复电脑网络 {#stop}

先关闭本次打开的系统代理或虚拟网卡，再点仪表盘的暂停按钮。等状态变成「未运行」，核对电脑原有的代理设置是否恢复，打开一个平时可以直连的网页确认网络正常。关闭窗口后仍能看到托盘图标时，客户端可能还在后台运行。

如果下次登录电脑又自动连上，打开 **工具 → 常规**。「自启动」控制登录后是否打开软件，「自动运行」控制打开软件后是否开始代理。希望登录时打开窗口、手动决定什么时候连接，可以只开前一项。

![常规设置中标出自启动和自动运行两个独立开关](/images/client-guides/flclash/mac/tools-startup.webp)

## 常见问题 {#faq}

### 提交后找不到新配置怎么办？

先看报错。如果提示格式错误，核对是否误填了登录页、邀请链接或单条节点分享链接。若服务商只提供 V2Ray 订阅，可以参考 [v2rayN 桌面教程](/blog/v2rayn/)。

### 同步出现 401 或 403 怎么办？

保留还能用的配置。检查服务商后台的订阅有效期、地址是否重置，以及复制时有没有漏掉问号后的内容。确认地址正确仍然报错时，向服务商提供时间、状态码和客户端版本，隐去个人链接。

### 所有节点都超时，先查什么？

先按[停用步骤](#stop)恢复原来的网络，确认平时能直连的网页仍能打开。重新启动后，选一个节点访问你实际需要的网站，同时查[连接记录](#verify)。如果网页能正常通过这条线路加载，只有延迟测试报错，先查测试地址能否访问。若网页也打不开，换一个节点重试，再检查套餐流量和有效期。
