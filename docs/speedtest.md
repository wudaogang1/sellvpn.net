---
title: 机场节点测速与历史记录
permalink: /speedtest/
createTime: 2026/12/17
article: false
contributors: false
readingTime: false
outline: false
description: 在浏览器测当前线路的下载速度和首字节时间，切换节点后对比结果。按机场、地区和日期查看公开测速样本，下载 Airport Benchmark 日报、截图与原始数据。
---

<Benchmark />

## 如何复测

在客户端选好节点，确认测速域名 `speed.cloudflare.com` 走这条线路。先测直连，再切换节点，保持设备和网络不变。分流规则可能让测速请求绕过代理。

浏览器的首字节时间包含连接、握手和服务端响应。下载速度按收到响应头后读取正文的时间估算。短时测速受缓存、网络负载和设备性能影响。想比较晚高峰表现，可以按[多日测速方法](/posts/airport-speed-test-method-2026/#repeat-check)记录失败与中断。

[机场套餐对比](/posts/vpn-airport-ranking-2026/) · [订阅与客户端兼容性](/posts/airport-subscription-clients-regions/) · [官网入口监测](/status/)
