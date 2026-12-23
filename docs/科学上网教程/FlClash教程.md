---
title: FlClash 图文教程：导入 Clash 订阅、切换代理组和更新配置
createTime: 2026/12/22 09:04:00
date: 2026-12-22T09:04:00.000Z
updateTime: 2026/12/22 09:04:00
permalink: /blog/flclash/
tags:
  - Clash
  - 客户端教程
description: 在 Android、Windows、macOS 和 Linux 安装 FlClash，从链接导入 Clash 配置，选择代理组，区分系统代理与 VPN 权限，并排查配置更新失败。
---

在 FlClash 里，**配置**决定有哪些节点和规则，**代理**决定某个组当前用哪条线路。第一次使用先添加配置。以后只想换节点，直接去「代理」就行。

<!-- more -->

## 下载适合设备的安装包

打开 [FlClash 官方发布页](https://github.com/concord-net/FlClash/releases/latest)，展开 Assets。手机和电脑使用不同的安装包。

| 系统 | 怎么选 |
| --- | --- |
| Android | 常见的 64 位 ARM 手机选 arm64-v8a 的 APK。其他机型先核对处理器架构。 |
| Windows | 在「设置 → 系统 → 系统信息」查看系统类型，按 x64 或 ARM64 选择安装程序。 |
| macOS | 在「关于本机」查看芯片，Apple 芯片选 ARM64，Intel 选 x64。 |
| Linux | 按发行版和处理器选择软件包，例如 Ubuntu 通常使用 deb。 |

## 从链接导入订阅

在服务商后台复制 **Clash 或 Clash Meta 订阅地址**。如果同时看到 V2Ray 和 Clash 两个按钮，选 Clash。

### 电脑端（以 macOS 版 0.9.5 为例）

点左侧 **配置**。已有配置时，点右上角的 **＋**。第一次使用时也可以点页面中间的「添加配置」。

![FlClash 配置页左侧入口和右上角加号](/images/client-guides/flclash/mac/profile-add.webp)

在弹出的菜单里选 **链接**。

![FlClash 添加菜单中的链接选项](/images/client-guides/flclash/mac/profile-link.webp)

在第二行 **链接** 中粘贴完整地址，保留问号后面的参数。第一行名称可以留空。点 **提交**，回到列表选中新配置，确认卡片右侧出现蓝色勾号。

![FlClash 从链接导入窗口中的链接输入框和提交按钮](/images/client-guides/flclash/mac/profile-submit.webp)

### Android 手机

点底部 **配置**，打开添加菜单，选 **链接**。粘贴完整订阅地址后，点弹窗右上角的 **✓** 保存。

<div style="display: flex; gap: 12px; max-width: 600px; margin: 1rem auto; align-items: flex-start">
  <img src="/images/client-guides/flclash/android/link.webp" alt="FlClash 安卓版添加配置时选择链接" style="width: calc(50% - 6px)" />
  <img src="/images/client-guides/flclash/android/form.webp" alt="FlClash 安卓版填写订阅链接后点右上角对勾" style="width: calc(50% - 6px)" />
</div>

## 启动服务并切换节点

打开 **仪表盘**。如果状态已经显示「运行中」，跳过启动步骤。下图是运行中的界面，此时再点蓝色暂停按钮会停止服务。

![FlClash 仪表盘的运行状态和启停按钮](/images/client-guides/flclash/mac/dashboard-start.webp)

Android 首次连接时，确认 VPN 授权窗口显示的是 FlClash 后再允许。电脑上如果想让遵循系统代理的浏览器使用这份配置，先记下原来的代理设置，再打开 **系统代理**。截图中使用的是虚拟网卡模式，两种模式无需同时开启。

打开 **代理**，点组名旁边的闪电按钮测试整组延迟。想单独复测某条线路，点卡片上的延迟数字。点卡片主体切换节点，蓝色勾号表示已选中。

![FlClash 代理页的整组测速按钮、单个节点延迟和选中标记](/images/client-guides/flclash/mac/proxy-test.webp)

如果使用规则模式，打开需要访问的网页，在「连接」里核对这次请求走的线路。某个网站显示 DIRECT，表示这次请求按规则直连。只测一个直连网站，无法判断刚选的节点能否使用。

## 更新后没有新节点怎么办

在电脑端打开 **配置**，右键点击原订阅的卡片，选择 **同步**。完成后回到「代理」查看节点列表。

![FlClash 配置卡片右键菜单中的同步选项](/images/client-guides/flclash/mac/profile-sync.webp)

- **同步失败**。若返回 401 或 403，先检查账户有效期和订阅地址是否已重置，保留仍能用的旧配置。
- **更新成功，节点仍没变**。检查更新的是哪份配置，再确认当前代理组有没有引用新节点。通过本地文件导入的副本，需要重新下载文件或改用订阅链接。
- **退出后浏览器断网**。重新打开客户端，先关闭系统代理，再停止服务，核对系统网络设置是否恢复到原值。

项目说明见 [FlClash 官方仓库](https://github.com/concord-net/FlClash)。只有 V2Ray 订阅时，手机可参考 [v2rayNG 教程](/blog/v2rayng/)，电脑可参考 [v2rayN 教程](/blog/v2rayn/)。
