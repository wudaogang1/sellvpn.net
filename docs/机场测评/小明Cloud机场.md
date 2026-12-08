---
title: 小明Cloud 机场测评｜5 元月付和 365 天流量包怎么选
createTime: 2026/12/08
date: 2026-12-08T00:00:00.000Z
updateTime: 2026/12/08
permalink: /posts/xiaomingcloud-review-2026/
description: 根据小明Cloud商店与帮助文档的截图，对比三档月付、两款 365 天流量包和 39 元年付，核对设备数、续购余额与节点状态。
tags:
  - 机场测评
  - 小明Cloud
---

小明Cloud 的 **200GB 月付 ¥5，同样容量的一次性包 ¥20**。11 月的两张商品卡都标了 3 台设备。假设总共用 200GB，集中在一个计费月用完，月付能省 ¥15。分到四个需要单独付费的月份，两种买法都是 ¥20。分到第五个月，逐月买要 ¥25，一次性包才开始省钱。

<!-- more -->

2026 年 12 月 8 日，Sell VPN 核对了小明Cloud 的公开入口，可打开注册表单。下文价格与账户规则取自「机场测试」11 月 19–20 日保存的商店和帮助文档截图。[原始测评与截图](https://jichangceshi.com/posts/xiaomingcloud)

[打开小明Cloud邀请注册页](https://se.xiaomingtg.com/#/register?invite_code=MTlZ4Jth)。通过此入口注册或购买，Sell VPN 可能获得佣金。[联盟披露](/affiliate-disclosure/)

## 六款套餐的付款与流量

| 付款方式 | 商品卡标价 | 标称流量 | 商品卡设备数 |
| --- | ---: | --- | ---: |
| 月付 | ¥5/月 | 每月 200GB | 3 台 |
| 月付 | ¥10/月 | 每月 500GB | 5 台 |
| 月付 | ¥16/月 | 每月 1000GB | 6 台 |
| 一次付，商品名标 365 天 | ¥20/次 | 共 200GB | 3 台 |
| 一次付，商品名标 365 天 | ¥30/次 | 共 500GB | 5 台 |
| 年付 | ¥39/年 | 100GB，发放周期待确认 | 2 台 |

**每月稳定用 250GB** 时，¥10 档是这三款月付中能覆盖用量的最低档。若只为某次出行在短时间内用 250GB，单买一个月 ¥10 比买 500GB 一次性包少付 ¥20。反过来，全年每月只扣 25GB，总共 300GB，逐月买 200GB 要 ¥60。如果服务商确认 500GB 一次性包能覆盖这段使用期，一包 ¥30 就够。上述比较按 11 月商品原价计算。[年付与月付商品卡](https://jichangceshi.com/images/xiaomingcloud-plans-top.webp) · [一次付商品卡](https://jichangceshi.com/images/xiaomingcloud-plans-mid.webp)

¥39 年付折合 ¥3.25/月，但卡上只写 100GB。若每月发放 100GB，一年累计可发 1200GB。若全年共用，一年就只有 100GB。另外，机场推荐View 还列过 **¥3/月的 100GB 档**，与上述截图中的年付商品有别。要按月付款，先在自己的商店确认是否有这个选项。要买年付，则看订单是否写明每月发放的额度和重置日。[机场推荐View 的套餐记录](https://view.jichang.io/xiaomingcloud)

## 365 天包到期和续买怎么算

商家 11 月 11 日的帮助文档写的是一次性流量用完为止、设备数量不限。11 月 20 日的两张在售商品卡却都把「365天」写进名称，并各自写了设备数。第三张截图里，一位用户的订阅确实显示「长期有效」，但那一栏对应 **1000GB** 型号。购买 200GB 或 500GB 包前，可以把具体型号发给客服，请对方确认开通后的到期日，以及第四台或第六台设备能否同时使用。[商家续费说明截图](https://jichangceshi.com/images/xiaomingcloud-rules.webp) · [1000GB 订阅的到期栏](https://jichangceshi.com/images/xiaomingcloud-account-term.webp)

余额也会影响续买时机。按该帮助文档，若一次性包里还剩 40GB，再买 200GB 后，余额会被覆盖成 **200GB**。如果是月付 200GB 提前用完，续购同一档只会延长期限，当期余额仍要等账单日才刷新。急需继续使用时，先比较面板里的当月重置费用和升级差价。[续费与流量重置规则](https://jichangceshi.com/images/xiaomingcloud-rules.webp)

## 节点、延迟与下载表现

11 月 20 日的订阅账户里，面板把 32 条记录全部标为在线，其中一条是官网提示。截图中的香港、日本、新加坡和台湾线路标注 VLESS、1 倍扣量。导入菜单列有 Clash、Shadowrocket 和 sing-box。[节点列表](https://jichangceshi.com/images/xiaomingcloud-nodes.webp) · [其他地区样本](https://jichangceshi.com/images/xiaomingcloud-nodes-regions.webp) · [客户端导入菜单](https://jichangceshi.com/images/xiaomingcloud-clients.webp)

机场推荐View 对随机节点做自动测速。其 12 月 3 日的记录列出下载 **241.4 Mbps、延迟 32.9 ms**。12 月 5 日的下载值达到探针的 **400 Mbps 上限**，延迟也升到 **119.7 ms**。后一天的记录同时出现了更高的吞吐量和更长的延迟。两条记录没有列出各自的节点和接入运营商，无法据此判断同一条线路在晚高峰有多快。[小明Cloud 的逐日测速记录](https://view.jichang.io/xiaomingcloud) · [探针采样说明](https://view.jichang.io/methodology)

若主要用来开视频会议，先固定常用地区节点，在自己通常开会的时段做一次语音或视频通话，记下有无抢话延迟、卡顿或断线。若主要看流媒体，则直接试常看的正片。公开探针有下载记录，特定节目的播放和 AI 对话仍需分别验证。[机场测速方法](/posts/airport-speed-test-method-2026/)
