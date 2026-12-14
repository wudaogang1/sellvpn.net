<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouteLink, usePageData } from 'vuepress/client'
import type { HomeAirport } from '../../homeAirports'
import { normalizeAirportQuery } from '../../airportSearch'
import notes from '../../../../data/entry-notes.json'
import latest from '../../../../data/airport-status/latest.json'
import BrandMark from './BrandMark.vue'

interface Note {
  price?: string
  note: string
  code?: string
  historical?: boolean
  detail?: string
  hash?: string
}
const page = usePageData<{ homeAirports: HomeAirport[] }>()
const query = ref('')
const filter = ref('all')
const feedback = ref('')
const list = ref<HTMLElement>()
const entries = computed(() => Object.entries<Note>(notes).map(([id, note]) => {
  const airport = page.value.homeAirports.find(item => item.id === id)
  if (!airport?.inviteUrl || !airport.reviewUrl) throw new Error('Missing entry: ' + id)
  const check = latest.results.find(row => row.id === id && row.entryUrl === airport.inviteUrl)
  return { ...airport, ...note, check }
}))
const results = computed(() => {
  const term = normalizeAirportQuery(query.value)
  return entries.value.filter(row => {
    if (filter.value === 'coupon' && (!row.code || row.historical)) return false
    if (filter.value === 'online' && !row.check?.available) return false
    return [row.name, row.id, ...(row.aliases || [])].some(name => normalizeAirportQuery(name).includes(term))
  })
})
function track(event: string, id: string) {
  window.zaraz?.track(event, { page_path: location.pathname, airport_id: id })
}
async function copy(id: string, code: string) {
  try {
    await navigator.clipboard.writeText(code)
  } catch {
    feedback.value = id + '-error'
    return
  }
  feedback.value = id
  track('coupon_copy', id)
}
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!list.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(items => {
    for (const item of items) {
      if (item.intersectionRatio < 0.5 || document.visibilityState !== 'visible') continue
      observer?.unobserve(item.target)
      track('affiliate_impression', (item.target as HTMLElement).dataset.entry!)
    }
  }, { threshold: 0.5 })
  list.value.querySelectorAll('[data-entry]').forEach(link => observer?.observe(link))
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section id="2026机场官网入口与优惠码汇总" class="entries" aria-label="机场注册入口">
    <div class="notice">
      通过邀请链接购买，本站可能获得佣金。价格和优惠为历史记录，请在结算页核对。
      <RouteLink to="/affiliate-disclosure/">联盟披露</RouteLink>
    </div>
    <div class="search">
      <input v-model="query" type="search" aria-label="搜索机场名称或别名" placeholder="搜索名称或别名，如小明">
      <span aria-live="polite">{{ results.length }} 家</span>
    </div>
    <div class="filters">
      <button v-for="(label, key) in { all: '全部', coupon: '有优惠码', online: '入口有响应' }" :key="key"
              type="button" :aria-pressed="filter === key" @click="filter = key">{{ label }}</button>
    </div>
    <div class="status-note">
      <RouteLink to="/status/">{{ latest.checkedAt.slice(0, 10) }} 入口监测</RouteLink>
      仅检查网页响应，未验证注册和节点。
    </div>
    <div ref="list">
      <div v-for="row in entries" v-show="results.includes(row)" :id="row.id === 'xiaomingcloud' ? '更多机场的独立文章' : undefined" :key="row.id" class="entry">
        <div class="name"><BrandMark :name="row.name" :src="row.logo" /><strong>{{ row.name }}</strong></div>
        <a class="no-icon register" :data-entry="row.id" :href="row.inviteUrl" target="_blank" rel="noopener noreferrer sponsored nofollow"
           :aria-label="row.name + '，前往注册（新窗口）'">前往注册 ↗</a>
        <div class="details">
          <strong v-if="row.price">{{ row.price }}</strong>
          <div>{{ row.note }}</div>
          <div v-if="row.code" class="coupon">
            <code>{{ row.code }}</code>
            <span v-if="row.historical">历史记录</span>
            <button v-else type="button" aria-live="polite" @click="copy(row.id, row.code)">
              {{ feedback === row.id ? '已复制' : feedback === row.id + '-error' ? '请手动复制' : '复制优惠码' }}
            </button>
          </div>
          <span v-if="!row.check?.available">{{ row.check ? '上次监测未通过' : '暂无监测记录' }}</span>
        </div>
        <RouteLink class="review" :to="row.reviewUrl + (row.hash || '')">{{ row.detail || '查看测评' }}</RouteLink>
      </div>
    </div>
    <div v-if="!results.length" class="empty">
      没有匹配的机场。<button type="button" @click="query = ''; filter = 'all'">清除搜索和筛选</button>
    </div>
  </section>
</template>

<style>
.sellvpn-entry-page .vp-breadcrumb li:last-child,
.sellvpn-entry-page .vp-breadcrumb li:nth-last-child(2) > .vpi-chevron-right,
.sellvpn-entry-page .vp-doc-meta > :not(.seo-byline) { display: none; }
.sellvpn-entry-page .vp-doc-container .vp-doc-meta { padding: 6px 0; margin: 0; }
.sellvpn-entry-page .vp-doc-title .page-title { font-size: clamp(1.4rem, 2.3vw, 2rem); text-wrap: balance; }
.sellvpn-entry-page .vp-doc-container.is-posts { padding-top: 18px; }
.sellvpn-entry-page .vp-doc-container .vp-breadcrumb { margin-bottom: 10px; }
</style>

<style scoped>
.entries { margin: 12px 0 32px; color: var(--sellvpn-c-ink); font-size: 15px; line-height: 1.55; }
.notice, .status-note, .details { color: var(--sellvpn-c-muted); font-size: 14px; }
.search, .filters, .name, .coupon { display: flex; align-items: center; gap: 10px; }
.search { margin: 14px 0 8px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 8px; background: var(--sellvpn-c-panel); }
.search:focus-within { outline: 2px solid var(--sellvpn-c-accent); }
.search input { flex: 1; min-width: 0; height: 46px; font: inherit; color: inherit; background: transparent; }
.search input::placeholder, .search span { color: var(--sellvpn-c-muted); }
.filters { gap: 4px; flex-wrap: wrap; }
.entries button { cursor: pointer; color: var(--sellvpn-c-accent); font-size: 14px; min-height: 36px; font-weight: 600; }
.filters button { padding: 0 12px; border-radius: 6px; }
.filters button[aria-pressed=true], .filters button:hover { background: var(--sellvpn-c-soft); color: var(--sellvpn-c-ink); }
.filters button[aria-pressed=true] { box-shadow: inset 0 -2px var(--sellvpn-c-accent); }
.status-note { margin: 8px 0 12px; font-size: 13px; }
.entry { display: grid; grid-template-columns: minmax(135px, 1fr) 2fr 108px; grid-template-areas: 'brand details register' 'brand details review'; align-items: center; gap: 3px 16px; padding: 16px 0; border-top: 1px solid var(--sellvpn-c-line); scroll-margin-top: 95px; }
.name { grid-area: brand; font-size: 16px; overflow-wrap: anywhere; }
.details { grid-area: details; }
.details strong { color: var(--sellvpn-c-ink); font-size: 15px; }
.entries .register { grid-area: register; text-align: center; background: var(--vp-c-brand-3); color: white; font-size: 14px; line-height: 42px; font-weight: 600; text-decoration: none; border-radius: 6px; }
.entries .register:hover { background: #10534e; }
.review { grid-area: review; text-align: center; font-size: 14px; padding: 6px 0; }
.empty { padding: 22px 0; }
.entries :is(button,a):focus-visible { outline: 2px solid var(--sellvpn-c-accent); outline-offset: 2px; }
@media (max-width: 720px) {
  .entry { grid-template-columns: 1fr 100px; grid-template-areas: 'brand register' 'details details' 'review review'; gap: 7px; padding: 12px 0; }
  .review { justify-self: start; text-align: left; }
  .search input { font-size: 16px; }
  .filters button { padding: 0 8px; }
}
</style>
