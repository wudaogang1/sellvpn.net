---
title: Hiddify 图文教程：从剪贴板添加订阅、选择代理和更新配置
createTime: 2026/12/22 09:01:00
date: 2026-12-22T09:01:00.000Z
updateTime: 2026/12/22 09:01:00
permalink: /blog/hiddify/
cover: /cover-science-internet-2026.jpg
tags:
  - 客户端教程
  - 科学上网入门
description: 在 iPhone、iPad、Android 或电脑上安装 Hiddify，从剪贴板导入订阅，检查当前配置文件，连接后切换代理，处理剪贴板为空和更新失败。
---

Hiddify 把每份订阅叫作一个 **配置文件**。如果首页已经显示配置名称，打开「代理」却提示「连接后可查看代理」，先回首页连接，再来看节点列表。

<!-- more -->

## 选择安装入口

- **iPhone 和 iPad**：打开 [Hiddify 的 App Store 页面](https://apps.apple.com/us/app/hiddify-proxy-vpn/id6596777532)，查看当前商店是否提供下载。
- **Android**：使用 [Google Play](https://play.google.com/store/apps/details?id=app.hiddify.com) 或 [官方发布页](https://github.com/hiddify/hiddify-app/releases/latest) 的 Android 安装包。
- **Windows、macOS 和 Linux**：从 [Hiddify 官方发布页](https://github.com/hiddify/hiddify-app/releases/latest) 选择系统对应的版本。

服务商提供 Hiddify 专用订阅时，优先复制该地址。也可以使用兼容的 sing-box、V2Ray 或 Clash 订阅。复制完整链接，不要把带有个人令牌的地址发到公开群聊。

## 从剪贴板添加配置文件

![Hiddify 操作示意图：从剪贴板添加远程订阅，服务商后台、＋ 添加配置文件、首页](/images/client-guides/hiddify-1.svg)

1. 在浏览器中复制订阅链接，切回 Hiddify。点首页 **＋**，打开 **添加配置文件**。
2. 选择 **剪贴板**。如果系统询问是否允许粘贴，确认来源后允许。提示剪贴板为空时，回到原页面重新复制，别在中间复制其他文字。
3. 导入完成后，核对首页显示的当前配置名称。已有多份配置时，打开配置列表，选中刚添加的那份。

如果导入的是单条节点链接，列表里只有一个节点很正常。想让服务商新增的节点也能随更新出现，需要使用远程订阅地址。

## 连接后查看代理

![Hiddify 操作示意图：连接后再看代理列表，首页、连接状态、代理](/images/client-guides/hiddify-2.svg)

点首页连接按钮。iPhone 或 iPad 首次使用时，系统可能要求允许添加 VPN 配置。Android 会显示 VPN 连接请求。核对应用名称后确认，等首页显示已连接，再打开 **代理**。

先用默认选择访问目标网页。如果某条线路不稳定，在可手动选择的组里切换另一条有响应的代理，再刷新同一页面。电脑端若只启用了系统代理，使用独立代理设置的应用可能不会跟随，需要核对应用自身的网络选项。

## 订阅有变动时怎么更新

在配置列表找到原订阅，点对应的刷新按钮或 **更新配置文件**。等到出现「配置文件已更新」，再打开代理列表确认变化。如果连接仍沿用旧线路，断开后重新连接。

- **更新失败，旧配置还能用**。先保留旧配置。检查服务商是否重置过链接，有新地址时另加一份配置，确认可用后再清理旧项。
- **代理全部无响应**。先断开，确认本地网络能正常访问网页，再检查订阅的流量和有效期。换网络后只测试同一条节点，便于判断问题出在哪一侧。

使用结束后，在首页点连接按钮断开。更多平台说明见 [Hiddify 官方项目](https://github.com/hiddify/hiddify-app)。
