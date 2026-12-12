<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import { collections } from '../../collectionSeo.mjs'

const route = useRoute()

const content = computed(() => collections.get(route.path))
const sections = [
  { path: '/blog/', label: '全部文章' },
  { path: '/reviews/', label: '机场测评' },
  { path: '/blog/categories/', label: '分类' },
  { path: '/blog/tags/', label: '标签' },
  { path: '/blog/archives/', label: '归档' },
]
</script>

<template>
  <div v-if="content" class="seo-collection-header">
    <header>
      <h1>{{ content.heading }}</h1>
      <p v-if="route.path === '/blog/'">第一次选购？先看 <RouteLink to="/posts/vpn-airport-ranking-2026/">机场推荐与套餐对比</RouteLink>，按预算、流量和客户端筛选。</p>
      <p v-else>{{ content.description }}</p>
    </header>
    <nav aria-label="文章索引">
      <RouteLink
        v-for="section in sections"
        :key="section.path"
        :to="section.path"
        :aria-current="section.path === route.path ? 'page' : undefined"
      >
        {{ section.label }}
      </RouteLink>
    </nav>
  </div>
</template>

<style scoped>
.seo-collection-header {
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
}

.seo-collection-header header {
  padding: clamp(10px, 2vw, 28px) 0 24px;
}

.seo-collection-header h1 {
  margin: 0 0 12px;
  font-size: clamp(2rem, 4.5vw, 3rem);
  font-weight: 750;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: var(--sellvpn-c-ink);
}

.seo-collection-header p {
  max-width: 44rem;
  margin: 0;
  line-height: 1.75;
  color: var(--sellvpn-c-muted);
}

.seo-collection-header p a { color: var(--vp-c-brand-1); font-weight: 650; text-decoration: underline; text-underline-offset: 3px; }

.seo-collection-header nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0 clamp(12px, 3vw, 32px);
  border-bottom: 1px solid var(--sellvpn-c-line);
}

.seo-collection-header nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 2px;
  border-bottom: 2px solid transparent;
  color: var(--sellvpn-c-muted);
  font-size: 14px;
  font-weight: 650;
}

.seo-collection-header nav a:hover {
  color: var(--vp-c-brand-1);
}

.seo-collection-header nav a[aria-current="page"] {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
</style>
