<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import type { ExplorerPlan } from '../../planExplorerMarkdown'
import { airportReviewBrands } from '../airportReviewBrands'

const props = defineProps<{ plans: ExplorerPlan[] }>()
const ready = ref(false)
const query = ref('')
const billing = ref('all')
const sort = ref('original')
const withCoupon = ref(false)
const showFilters = ref(false)
const searchInput = ref<HTMLInputElement>()

onMounted(() => { ready.value = true })

function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

function readQuote(text: string) {
  // Use the first quoted tariff. Later amounts can be discounts or seasonal alternatives.
  const price = /[¥￥]\s*(\d+(?:\.\d+)?)\s*\/\s*(月|\d+(?:\.\d+)?\s*GB)/i.exec(text)
  if (!price) return { monthly: null, unit: '', amount: '', note: text }
  const prefix = text.slice(0, price.index).trim()
  const suffix = text.slice(price.index + price[0].length).replace(/^[\s，,]+/, '')
  return {
    monthly: price[2] === '月' ? Number(price[1]) : null,
    unit: price[2],
    amount: price[1],
    note: [prefix, suffix].filter(Boolean).join(' · '),
  }
}

const entries = computed(() => props.plans.map(plan => {
  const brand = airportReviewBrands[plan.reviewUrl.split('#')[0]]
  return {
    plan,
    brand,
    quote: readQuote(plan.priceText),
    searchText: normalize([plan.name, brand?.name, plan.couponCode].join(' ')),
  }
}))

const results = computed(() => {
  const search = normalize(query.value.trim())
  const filtered = entries.value.filter(({ quote, plan, searchText }) => {
    if (!searchText.includes(search) || (withCoupon.value && !plan.couponCode)) return false
    switch (billing.value) {
      case 'monthly': return quote.monthly !== null
      case 'under10': return quote.monthly !== null && quote.monthly <= 10
      case 'under20': return quote.monthly !== null && quote.monthly <= 20
      case 'traffic': return quote.unit.toUpperCase().endsWith('GB')
      case 'unknown': return !quote.amount
      default: return true
    }
  })
  if (sort.value === 'original') return filtered
  const direction = sort.value === 'ascending' ? 1 : -1
  return filtered.sort((a, b) => {
    const left = a.quote.monthly
    const right = b.quote.monthly
    if (left === null || right === null) return Number(left === null) - Number(right === null)
    return direction * (left - right)
  })
})

const changed = computed(() => query.value !== '' || billing.value !== 'all' || sort.value !== 'original' || withCoupon.value)

function reset() {
  query.value = ''
  billing.value = 'all'
  sort.value = 'original'
  withCoupon.value = false
  searchInput.value?.focus()
}
</script>

<template>
  <div class="plan-explorer">
    <fieldset class="pe-controls" :class="{ expanded: showFilters }" :disabled="!ready" aria-label="筛选和排序">
      <div class="pe-fields">
        <label class="pe-search">
          <span>搜索服务商</span>
          <span class="pe-input">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
            <input ref="searchInput" v-model="query" type="search" placeholder="输入名称或优惠码" aria-controls="plan-results">
          </span>
        </label>
        <button class="pe-filter-toggle" type="button" :aria-expanded="showFilters" aria-controls="plan-filter-options plan-coupon-option" @click="showFilters = !showFilters">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 6h6m4 0h6M2 14h9m4 0h3"/><circle cx="10" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>
          筛选
        </button>
        <div id="plan-filter-options" class="pe-selectors">
          <label><span>参考套餐</span>
            <select v-model="billing" aria-controls="plan-results">
              <option value="all">全部套餐</option>
              <option value="monthly">所有月付套餐</option>
              <option value="under10">月付 ¥10 以内</option>
              <option value="under20">月付 ¥20 以内</option>
              <option value="traffic">按量报价</option>
              <option value="unknown">报价待核</option>
            </select>
          </label>
          <label><span>排列方式</span>
            <select v-model="sort" aria-controls="plan-results">
              <option value="original">文章收录顺序</option>
              <option value="ascending">参考月价从低到高</option>
              <option value="descending">参考月价从高到低</option>
            </select>
          </label>
        </div>
      </div>
      <div id="plan-coupon-option" class="pe-options">
        <label><input v-model="withCoupon" type="checkbox" aria-controls="plan-results">仅看有优惠码记录的套餐</label>
      </div>
      <p v-if="sort !== 'original' || billing.startsWith('under')" class="pe-sort-note">月价取每行首个标注的月付原价，含体验档。按月价排序时，按量和待核报价列在最后。</p>
    </fieldset>
    <div class="pe-result-bar">
      <div class="pe-count">
        <span role="status" aria-live="polite">显示 <strong>{{ results.length }}</strong> / {{ plans.length }} 家服务商</span>
        <button v-if="changed" type="button" @click="reset">重置</button>
      </div>
      <a href="#samples">查看测速样本 <span aria-hidden="true">↓</span></a>
    </div>
    <div v-if="results.length" id="plan-results" class="pe-list">
      <div class="pe-columns pe-heading" aria-hidden="true">
        <span>服务商</span><span>参考价格与流量</span><span>优惠码记录</span><span>详情</span>
      </div>
      <details v-for="{ plan, brand, quote } in results" :key="plan.reviewUrl" class="pe-entry">
        <summary class="pe-columns">
          <span class="pe-provider">
            <img v-if="brand" :src="brand.src" width="36" height="36" loading="lazy" decoding="async" alt="">
            <strong>{{ plan.name }}</strong>
          </span>
          <span class="pe-quote">
            <span v-if="quote.amount" class="pe-price"><b>¥{{ quote.amount }}</b><small>/{{ quote.unit }}</small></span>
            <span v-if="quote.note" class="pe-note">{{ quote.note }}</span>
          </span>
          <span class="pe-promo">
            <span v-if="plan.couponCode" class="pe-code">{{ plan.couponCode }}</span>
            <span v-else class="pe-note">{{ plan.coupon }}</span>
          </span>
          <span class="pe-toggle" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m4 6 4 4 4-4"/></svg></span>
        </summary>
        <div class="pe-expanded">
          <dl class="pe-facts">
            <div class="pe-mobile-fact"><dt>参考价格与流量</dt><dd>{{ plan.priceText }}</dd></div>
            <div :class="{ 'pe-mobile-fact': !plan.couponCode }"><dt>优惠说明</dt><dd>{{ plan.coupon }}</dd></div>
            <div><dt>使用条件</dt><dd>{{ plan.features }}</dd></div>
            <div><dt>核对记录</dt><dd>{{ plan.evidence }}</dd></div>
          </dl>
          <div class="pe-links">
            <RouteLink class="pe-report" :to="plan.reviewUrl">{{ plan.reviewLabel === '查看详情' ? '阅读测评' : plan.reviewLabel }} <span aria-hidden="true">→</span></RouteLink>
            <a :href="plan.inviteUrl" rel="sponsored nofollow noopener" target="_blank">站外邀请入口 <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </details>
    </div>
    <div v-else id="plan-results" class="pe-empty">
      <strong>没有匹配的套餐</strong>
      <p>可以缩短搜索词，或清除筛选条件查看全部服务商。</p>
      <button type="button" @click="reset">清除筛选</button>
    </div>
  </div>
</template>

<style scoped>
.plan-explorer {
  --pe-gutter: clamp(14px, 2vw, 24px);
  color: var(--sellvpn-c-ink);
  font-size: 15px;
  line-height: 1.55;
}
.pe-controls {
  min-width: 0;
  padding: 16px var(--pe-gutter) 12px;
  margin: 0;
  border: 1px solid var(--sellvpn-c-line);
  border-radius: 12px;
  background: var(--sellvpn-c-soft);
}
.pe-fields {
  display: grid;
  grid-template-columns: minmax(200px, 1.6fr) repeat(2, minmax(155px, 1fr));
  gap: 10px 18px;
}
.pe-selectors { display: contents; }
.pe-filter-toggle { display: none; }
.pe-fields label {
  display: grid;
  min-width: 0;
  gap: 5px;
  color: var(--sellvpn-c-muted);
  font-size: .8rem;
  font-weight: 630;
}
.pe-input, .pe-fields select {
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  color: var(--sellvpn-c-ink);
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--sellvpn-c-panel);
  font: inherit;
  font-size: .91rem;
  font-weight: 500;
}
.pe-fields select { appearance: auto; cursor: pointer; }
.pe-input svg { width: 17px; height: 17px; flex: none; color: var(--sellvpn-c-muted); }
.pe-input input { width: 100%; min-width: 0; height: 40px; color: inherit; outline: 0; font: inherit; }
.pe-input input::placeholder { color: var(--sellvpn-c-muted); opacity: .9; }
.pe-input:focus-within, .pe-fields select:focus-visible, .pe-entry summary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.pe-options, .pe-options label, .pe-result-bar, .pe-links {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pe-options { min-height: 32px; margin-top: 8px; justify-content: space-between; }
.pe-options label, .pe-count button { min-height: 32px; font-size: .83rem; cursor: pointer; }
.pe-options input { width: 16px; height: 16px; accent-color: var(--vp-c-brand-1); }
.pe-count button, .pe-empty button { color: var(--vp-c-brand-1); font-weight: 620; }
.pe-sort-note { margin: 4px 0 0; color: var(--sellvpn-c-muted); font-size: .82rem; }
.pe-result-bar { justify-content: space-between; margin: 16px 0 8px; font-size: .85rem; color: var(--sellvpn-c-muted); }
.pe-count { display: flex; flex-wrap: wrap; align-items: center; gap: 0 9px; }
.pe-result-bar strong { color: var(--sellvpn-c-ink); font-size: 1.04rem; font-variant-numeric: tabular-nums; }
.pe-result-bar a { display: inline-flex; align-items: center; min-height: 36px; gap: 6px; }
.pe-list, .pe-empty { border: 1px solid var(--sellvpn-c-line); border-radius: 12px; background: var(--sellvpn-c-panel); }
.pe-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.9fr) minmax(96px, .65fr) 32px;
  align-items: center;
  gap: clamp(12px, 2vw, 30px);
  padding: 13px var(--pe-gutter);
}
.pe-heading { border-radius: 12px 12px 0 0; background: var(--sellvpn-c-soft); color: var(--sellvpn-c-muted); font-size: .78rem; font-weight: 650; }
.pe-entry { margin: 0; padding: 0; border-top: 1px solid var(--sellvpn-c-line); }
.pe-entry summary { min-height: 66px; margin: 0; list-style: none; cursor: pointer; }
.pe-entry summary::-webkit-details-marker { display: none; }
.pe-entry summary:hover, .pe-entry[open] { background: var(--vp-c-brand-soft); }
.pe-entry:last-child, .pe-entry:last-child:not([open]) summary { border-radius: 0 0 12px 12px; }
.pe-provider { display: flex; align-items: center; gap: 10px; min-width: 0; }
.pe-provider img { width: 36px; height: 36px; flex: none; object-fit: contain; padding: 3px; border: 1px solid var(--sellvpn-c-line); border-radius: 7px; background: white; }
.pe-provider strong { font-size: 1rem; color: var(--sellvpn-c-ink); line-height: 1.4; }
.pe-quote { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
.pe-price { white-space: nowrap; color: var(--sellvpn-c-ink); font-variant-numeric: tabular-nums; }
.pe-price b { font-size: 1.08rem; font-weight: 690; }
.pe-price small { padding-left: 2px; font-size: .78rem; color: var(--sellvpn-c-muted); }
.pe-note { color: var(--sellvpn-c-muted); font-size: .84rem; overflow-wrap: anywhere; }
.pe-code { display: inline-block; padding: 2px 7px; border: 1px dashed var(--vp-c-border); border-radius: 5px; color: var(--vp-c-brand-1); font: 600 .82rem/1.5 ui-monospace, monospace; }
.pe-toggle { display: grid; width: 30px; height: 30px; place-items: center; color: var(--vp-c-brand-1); }
.pe-toggle svg { width: 16px; height: 16px; }
.pe-entry[open] .pe-toggle { transform: rotate(180deg); }
.pe-expanded { padding: 0 var(--pe-gutter) 16px; }
.pe-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 12px 24px; margin: 0; padding: 14px 0 6px; border-top: 1px solid var(--sellvpn-c-line); }
.pe-facts dt { font-size: .77rem; color: var(--sellvpn-c-muted); }
.pe-facts dd { margin: 3px 0 0; font-size: .91rem; }
.pe-mobile-fact { display: none; }
.pe-links { flex-wrap: wrap; gap: 10px 20px; padding-top: 8px; }
.pe-links a, .pe-result-bar a { color: var(--vp-c-brand-1); font-size: .85rem; font-weight: 620; text-decoration: none; }
.pe-links a { display: inline-flex; align-items: center; min-height: 36px; gap: 6px; }
.pe-links a.pe-report { padding: 3px 12px; color: var(--sellvpn-c-panel); border-radius: 5px; background: var(--vp-c-brand-1); }
.pe-links a:hover, .pe-result-bar a:hover { text-decoration: underline; }
.pe-empty { padding: 28px 18px; text-align: center; }
.pe-empty p { margin: 4px 0; color: var(--sellvpn-c-muted); font-size: .91rem; }
.pe-empty button { min-height: 40px; }
@media (max-width: 700px) {
  .pe-fields { grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 8px; }
  .pe-filter-toggle {
    display: inline-flex;
    min-height: 42px;
    align-items: center;
    gap: 6px;
    padding: 0 12px;
    border: 1px solid var(--vp-c-border);
    border-radius: 6px;
    color: var(--vp-c-brand-1);
    background: var(--sellvpn-c-panel);
    font-size: .87rem;
    font-weight: 650;
  }
  .pe-filter-toggle svg { width: 17px; height: 17px; }
  .pe-selectors { display: grid; grid-column: 1 / -1; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .pe-controls:not(.expanded) :is(.pe-selectors, .pe-options) { display: none; }
  .pe-fields select { padding-inline: 6px; font-size: .84rem; }
  .pe-input input { font-size: 16px; }
  .pe-result-bar { margin-top: 8px; }
  .pe-heading { display: none; }
  .pe-entry:first-of-type { border-top: 0; border-radius: 12px 12px 0 0; }
  .pe-entry:first-of-type summary { border-radius: 12px 12px 0 0; }
  .pe-entry summary {
    grid-template-columns: minmax(0, 1fr) auto 18px;
    gap: 6px 8px;
  }
  .pe-provider { gap: 8px; }
  .pe-provider img { width: 28px; height: 28px; }
  .pe-quote { grid-column: 1 / -1; grid-row: 2; gap: 2px 8px; }
  .pe-promo { grid-column: 2; grid-row: 1; }
  .pe-toggle { grid-column: 3; grid-row: 1; width: 18px; }
  .pe-controls { padding: 12px; }
  .pe-options { flex-wrap: wrap; gap: 0 6px; }
}
@media (max-width: 640px) {
  .pe-list { border: 0; background: none; }
  .pe-list .pe-entry {
    margin-block: .35rem;
    border: 1px solid var(--sellvpn-c-line);
    border-radius: 8px;
    background: var(--sellvpn-c-panel);
  }
  .pe-list .pe-entry summary {
    min-height: 48px;
    padding: .45rem .75rem;
    border-radius: inherit;
  }
  .pe-quote { grid-row: 1; grid-column: 2; }
  .pe-quote .pe-note, .pe-promo { display: none; }
  .pe-mobile-fact { display: block; }
  .pe-facts { display: block; padding-block: .5rem 0; }
  .pe-facts > div { margin-block: .16rem; line-height: 1.45; }
  .pe-facts :is(dt, dd) { display: inline; margin: 0; }
  .pe-facts dt::after { content: '：'; }
  .pe-facts dd { font-size: .875rem; }
}
@media (scripting: none) {
  .pe-controls { display: none; }
}
</style>
