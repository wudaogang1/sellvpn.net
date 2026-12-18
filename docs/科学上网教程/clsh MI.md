---
title: Clash Mi 使用教程（2026）：iPhone、iPad 订阅导入与排错
createTime: 2026/03/24 10:34:23
date: 2026-03-24T10:34:23.000Z
updateTime: 2026/12/18
permalink: /blog/clashmi/
cover: /images/clashmi/cover-clashmi.png
description: 在 iPhone 或 iPad 上安装 Clash Mi，添加 YAML 订阅链接、启用配置并验证连接。遇到导入失败、全局模式无法联网或连接后流量为 0 时，按订阅格式、代理组和 TUN 设置逐项排查。
tags:
  - Clash
  - 客户端教程
---
内容修订：**2026年12月18日**

在 iPhone 或 iPad 上使用 Clash Mi，要先从服务商后台复制 **Clash 格式的订阅链接**。打开「我的配置」，点右上角的「+」，选择「添加配置链接」。导入后选中这份配置，再回到首页打开连接开关。

如果手里只有账号和密码，先确认服务商是否支持第三方客户端。有些套餐只能在服务商自己的 App 里登录。[了解账号登录和订阅导入的区别](/blog/vpn-vs-airport/#一句话结论)

<!-- more -->

![Clash Mi 官网与应用概览](/images/clashmi/cover-clashmi.png)

在 [Clash Mi 官方网站](https://clashmi.app/) 可以找到用户手册和各平台的安装包。

---

## Clash Mi 有什么特点

Clash Mi 是免费的代理客户端，使用 `mihomo`（Clash Meta）内核读取 YAML 配置。配置里可以包含节点、代理组和分流规则。客户端负责执行这些规则，节点的可用地区、流量和设备限制由订阅服务商决定。

![Clash Mi 主界面预览](/images/clashmi/main-screen.png)

---

## 使用前准备

先按 [Clash Mi 官方用户手册](https://clashmi.app/guide/) 和 App Store 的兼容性说明核对系统版本。

| 项目 | 要求 |
| --- | --- |
| iPhone / iPad | iOS 15 或 iPadOS 15 及以上 |
| macOS | 12 及以上 |
| Android | 8 及以上 |
| Windows | 10 及以上 |

::: tip 先准备好订阅链接
如果后台同时列出「官网」「邀请链接」和「复制订阅」，选择「复制订阅」里的 Clash 格式。订阅地址可能包含个人凭据，向客服反馈时请遮住完整链接和二维码。

还没有订阅时，先确认服务商能提供 Clash Mi 可导入的配置，再[比较月付套餐和设备限制](/posts/vpn-airport-ranking-2026/#plans)。
:::

---

## 一、下载安装 Clash Mi

### iPhone 和 iPad {#ios-ipados-macos}

日常使用可以选择 [App Store 的 Clash Mi 正式版](https://apps.apple.com/us/app/clash-mi/id6744321968)。在美区商店核对开发者 **Supernova Nebula LLC** 和应用 ID **6744321968**，避免下载同名应用。

如果当前商店搜不到 Clash Mi，可以先看[如何注册美区 Apple ID](/blog/us-apple-id-register/)。需要试用新功能时可查看 [Clash Mi 的 TestFlight 测试版](https://testflight.apple.com/join/bjHXktB3)。正式版和测试版会互相覆盖，切换前请备份配置。

---

### macOS、Android、Harmony、Windows 和 Linux {#android-harmony-windows-linux}

打开 [Clash Mi 各平台官方下载页](https://clashmi.app/download) 选择系统。Mac 用户找 macOS 栏的稳定版，Windows 用户可选安装包或压缩包。Android 手机和平板与 Android TV 有各自的下载入口。

---

## 二、3 步快速上手（iOS 示例）

### 第 1 步：导入订阅

打开「我的配置」，点右上角的「+」，选择「添加配置链接」。粘贴从服务商后台复制的完整地址，保留问号后面的参数。

![Clash Mi 添加配置](/images/clashmi/add-profile.png)

---

### 第 2 步：确认配置已生效

在配置列表中点选刚导入的那一项。如果列表里已有多份订阅，回到首页前确认选中的是本次要用的配置。

![Clash Mi 配置列表](/images/clashmi/profile-list.png)

---

### 第 3 步：开启连接

返回主界面，打开连接开关。

连接后，在浏览器中打开一个平时需要通过所选节点访问的页面。回到 Clash Mi 的「面板」查看这次连接匹配的规则和节点。若页面走的是 `DIRECT`（直连），只能说明它通过本地网络打开了，还需要用匹配代理规则的页面验证节点。

![Clash Mi 开启连接](/images/clashmi/connect.png)

---

## 三、在线面板怎么用

从主菜单进入「面板」。想知道某次访问为什么没走预期的节点，可以先在「连接」里找到目标域名，再对照「代理」里对应代理组的选择。每次只切换一个节点，然后重新打开页面，便于比较结果。

如果面板要求验证，可在「核心设置」中查看 `secret`。这是面板访问密钥，请勿贴到公开截图、群聊或陌生网页里。界面与默认连接参数可查阅 [Clash Mi 在线面板说明](https://clashmi.app/guide/online-panel)。

---

## 四、常见问题（FAQ）

### 1) 开启全局模式后无法连接

打开「代理 → GLOBAL」，查看当前选项。若显示 `DIRECT`，全局流量仍然直连。改选配置中已有的「节点选择」或「自动选择」组，并确认组内有可用节点，再重新打开之前失败的网页。

---

### 2) 连接成功但流量一直为 0

先发起一次新的访问，观察「连接」中是否出现记录。如果没有记录，检查 TUN 是否设为「覆写」并已启用，然后重新连接。使用服务商原始配置且不想覆写时，可请服务商核对 TUN 设置。Windows 用户如果遇到 `configure tun interface: Access is denied`，可以管理员身份重启 Clash Mi 再连接。

---

### 3) 订阅添加失败

1. 核对后台的导出选项。Clash Mi 需要 Clash YAML 配置，不能直接导入 sing-box 或 V2Ray 格式。给地址末尾加上 `.yaml` 也不会转换配置内容。
2. 如果已选 Clash 格式，查看服务商是否要求特定的 `User-Agent`。如有要求，在「应用设置 → UserAgent」按其说明填写，重新更新订阅。
3. 如果下载成功但连接时报 `yaml: line`，记下报错行号，重新更新配置。若仍然报错，将行号和脱敏后的错误信息发给配置提供方。

其他错误可在 [Clash Mi 官方常见问题](https://clashmi.app/guide/faq) 中按报错文字查找。

---

## 五、下一步阅读

如果你已经完成 Clash Mi 配置，可以继续阅读：

- [Clash Verge 使用教程：Windows、macOS 导入机场订阅](/blog/clash-verge/)
- [Shadowrocket 使用教程：iPhone 小火箭导入机场订阅](/blog/shadowrocket/)
- [机场测速怎么测才准确？](/posts/airport-speed-test-method-2026/)
- [机场防跑路与避坑指南](/posts/airport-risk-checklist-2026/)
- [ChatGPT 提示地区不受支持时怎么排查](/posts/chatgpt-airport-ranking-2026/#unsupported-country)
- [2026流媒体机场推荐](/posts/streaming-airport-ranking-2026/)

## 总结

排错时先确定在哪一步出错。配置没出现在列表里，先检查订阅地址和格式。已有配置却打不开网页，再去面板查看访问记录、实际匹配的规则和节点。
