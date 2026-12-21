---
home: true
pageClass: sellvpn-home-page
title: SellVPN 的个人科技博客
date: 2026-07-18T00:00:00.000Z
updateTime: 2026/12/21
description: 我在 SellVPN 写网络工具、客户端配置和数字生活笔记，记录订阅故障怎么排查、机场套餐怎么选。这里也有免费机场订阅、使用教程和文章归档。
sitemap:
  changefreq: daily
  priority: 1.0
config:
  - type: custom
    containerClass: journal-container
---

<script setup>
import BlogIntro from '@source/.vuepress/theme/components/BlogIntro.vue'
import BlogArticles from '@source/.vuepress/theme/components/BlogArticles.vue'
</script>

<main class="journal">
  <BlogIntro />
  <nav class="journal-picks" aria-label="推荐阅读">
    <h2>推荐阅读</h2>
    <a href="/free/">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM2 6h20v4H2zM12 6v14M12 6C12 2 6 0 6 4c0 2 3 2 6 2Zm0 0c0-4 6-6 6-2 0 2-3 2-6 2Z"/></svg>
      免费机场订阅
    </a>
    <a href="/posts/vpn-airport-ranking-2026/">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/></svg>
      机场选购指南
    </a>
    <a href="/blog/clash-verge/">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M7 8l2.5 2.5L7 13m5 0h4"/></svg>
      Clash 使用教程
    </a>
  </nav>
  <BlogArticles />
  <nav class="journal-index" aria-label="专题索引">
    <h2>常用索引</h2>
    <div>
      <a id="airports" href="/airports/">机场名录</a>
      <a href="/reviews/">测评目录</a>
      <a href="/status/">入口监测</a>
      <a href="/posts/airport-coupon-table/">优惠码</a>
    </div>
    <div>
      <a href="/posts/jieshao/">网络入门</a>
      <a href="/blog/vpn-vs-airport/">VPN 与机场</a>
      <a href="/posts/accelerator-vpn-ladder-difference/">加速器与代理</a>
    </div>
  </nav>
</main>
