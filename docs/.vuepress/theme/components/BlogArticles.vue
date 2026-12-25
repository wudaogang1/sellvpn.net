<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { usePostsData } from 'vuepress-theme-plume/client'

// Short display titles keep the full original headlines and URLs on the articles.
const titles: Record<string, string> = {
  '/posts/airport-subscription-clients-regions/': '40 家机场里，哪些支持 Clash 和小火箭？',
  '/posts/jisu123-review-2026/': '极速 123 的 1200 GB，实际能用多少？',
  '/posts/xinghuayun-review-2026/': '杏花云的 3 元月付，晚高峰表现如何？',
  '/posts/xiaomingcloud-review-2026/': '小明 Cloud，月付和 365 天流量包怎么选？',
  '/posts/liyun-review-2026/': '鲤云的月付和季付，差价有多大？',
  '/posts/jinyun-review-2026/': '锦云的年包和月付，哪种适合偶尔用？',
  '/posts/wenlianyun-review-2026/': '稳连云的优惠码和流量重置规则',
  '/posts/telegram-jisou-shutdown/': 'Telegram 极搜停运后，怎么查账和找回频道？',
  '/posts/accelerator-vpn-ladder-difference/': '加速器、VPN 和代理到底有什么区别？',
  '/posts/chatgpt-airport-ranking-2026/': 'ChatGPT 提示地区不受支持，先查哪里？',
  '/posts/airport-speed-test-method-2026/': '测节点时，为什么要把晚高峰单独记下来？',
  '/posts/airport-risk-checklist-2026/': '买机场套餐之前，先检查这几件事',
  '/blog/clash-verge/': 'Clash Verge 订阅更新失败，怎么排查？',
  '/blog/flclash/': 'FlClash 桌面版如何导入订阅、切换节点和验证线路？',
  '/blog/flclash-android/': 'FlClash 安卓版从安装 APK 到确认应用走哪条线路',
  '/blog/v2rayng/': 'v2rayNG 安卓版如何添加订阅、更新节点和检查连接？',
  '/blog/shadowrocket/': '在 iPhone 上用小火箭导入和更新订阅',
}
const categories: Record<string, string> = {
  '机场测评': '机场测评',
  '科学上网教程': '实用教程',
  '机场推荐': '网络笔记',
}
const posts = usePostsData()
const articles = computed(() => (posts.value['/'] ?? []).map(post => {
  const category = post.categoryList?.[0]?.name ?? ''
  const date = post.createTime.slice(0, 10).replaceAll('/', '-')
  return {
    path: post.path, date,
    title: titles[post.path] || post.title,
    group: categories[category] || category || '随笔',
    minutes: Math.ceil(post.readingTime?.minutes ?? 0),
  }
}))
const groups = computed(() => ['全部', ...new Set(articles.value.map(article => article.group))])
const selected = ref('全部')
const ready = ref(false)
onMounted(() => { ready.value = true })
const limit = 8
const visible = computed(() => articles.value.filter(a => selected.value === '全部' || selected.value === a.group).slice(0, limit))
</script>

<template>
  <section class="journal-feed" aria-labelledby="recent-title">
    <div class="journal-heading">
      <h2 id="recent-title">最近文章</h2>
      <div class="journal-filters" role="group" aria-label="按主题筛选最近文章">
        <button v-for="group in groups" :key="group" type="button" :disabled="!ready" :aria-pressed="selected === group" @click="selected = group">
          {{ group }}
        </button>
      </div>
    </div>
    <ul class="journal-list" aria-live="polite">
      <li v-for="item in visible" :key="item.path">
        <a :href="item.path">
          <time :datetime="item.date">{{ item.date.replaceAll('-', '.') }}</time>
          <span class="journal-title">{{ item.title }}</span>
          <span class="journal-meta">{{ item.group }}<template v-if="item.minutes"> · {{ item.minutes }} 分钟</template></span>
        </a>
      </li>
    </ul>
    <a class="journal-all" href="/blog/">查看全部文章
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 10h15m-6-6 6 6-6 6"/></svg>
    </a>
  </section>
</template>
