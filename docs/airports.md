---
title: 机场名录与订阅方式
permalink: /airports/
pageClass: sellvpn-airports-page
createTime: 2026/12/21
article: false
contributors: false
outline: false
readingTime: false
showAffiliateDisclosure: false
description: 按名称、别名和通用订阅支持情况查找机场，查看单家测评、客户端兼容性和节点地区。也可以按月付预算或按量付费方式比较套餐。
---

<script setup>
import HomeAirportDirectory from '@source/.vuepress/theme/components/HomeAirportDirectory.vue'
</script>

输入名称或别名，按订阅方式和资料类型筛选。想先看价格，可以[对比套餐](/posts/vpn-airport-ranking-2026/)或直接按需求查找。

<nav class="airport-plan-links" aria-label="按需求对比套餐">
  <a href="/posts/vpn-airport-ranking-2026/?budget=under10#plans">月付 10 元以内</a>
  <a href="/posts/vpn-airport-ranking-2026/?budget=traffic#plans">按量付费</a>
  <a href="/posts/vpn-airport-ranking-2026/?client=supported#plans">通用订阅</a>
  <a href="/posts/vpn-airport-ranking-2026/#samples">测速样本</a>
</nav>

<div class="sv-home">
  <HomeAirportDirectory />
</div>

<style>
.sellvpn-airports-page .vp-doc-container.is-posts {
  padding: clamp(20px, 3vw, 40px) clamp(16px, 4.2vw, 52px) 72px;
}
.sellvpn-airports-page .vp-doc-container.is-posts > .container {
  max-width: 1200px;
}
.vp-layout.sellvpn-airports-page .vp-doc-container.is-posts:not(.has-sidebar) > .container > .content {
  min-width: 0;
  max-width: none;
  padding: 0;
}
.sellvpn-airports-page .vp-doc-meta {
  display: none;
}
.sellvpn-airports-page .airport-plan-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  font-size: .9rem;
}
.sellvpn-airports-page .airport-plan-links a {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
}
.sellvpn-airports-page .sv-home .home-airports {
  margin-top: 1.5rem;
}
.sellvpn-airports-page .vp-doc .home-airports .airport-heading h2 {
  margin: 0;
}
</style>
