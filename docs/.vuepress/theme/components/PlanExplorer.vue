<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { RouteLink, usePageData, useRoute, useRouter } from 'vuepress/client'
import type { ExplorerPlan } from '../../planExplorerMarkdown'
import { groupLabels, useSubscriptions } from '../../subscriptionGroups'
import { normalizeAirportQuery } from '../../airportSearch'
import { coupons, planEntry, exportPlans, trafficVariant } from '../../planComparison'
import BrandMark from './BrandMark.vue'

const props = defineProps<{ plans: ExplorerPlan[] }>()
const page = usePageData()
const fullDirectory = computed(() => page.value.frontmatter.fullAirportDirectory === true)
const route = useRoute()
const router = useRouter()
const subscriptions = useSubscriptions()
const ready = ref(false)
const showFilters = ref(false)
const selected = ref<string[]>([])
const compare = ref<HTMLElement>()
const searchInput = ref<HTMLInputElement>()
const budgets: Record<string, string> = {
  monthly: '所有月付', under10: '月付 ¥10 以内', under20: '月付 ¥20 以内',
  traffic: '一次性流量包', unknown: '报价待核',
}
const clients: Record<string, string> = {
  ...groupLabels, clash: 'Clash / Mihomo', shadowrocket: 'Shadowrocket',
}
const defaults = { query: '', budget: '', client: '', region: '', devices: '', volume: '', proof: '', sort: '' }
const filters = reactive({ ...defaults })
const changed = computed(() => Object.values(filters).some(Boolean))
const activeLabels = computed(() => [
  budgets[filters.budget],
  clients[filters.client],
  filters.region,
  filters.devices === 'unlimited' ? '不限台数' : filters.devices && '至少 ' + filters.devices + ' 台',
  filters.volume && '至少 ' + filters.volume + 'GB',
  filters.proof === 'sample' ? '第三方测速' : coupons[filters.proof as keyof typeof coupons],
  filters.sort === 'cost' ? '每 100GB 成本' : filters.sort && (filters.sort === 'ascending' ? '月价升序' : '月价降序'),
].filter(Boolean).join(' · '))

function applyPreset() {
  const { budget, client } = route.query
  Object.assign(filters, defaults)
  if (typeof budget === 'string' && Object.hasOwn(budgets, budget)) filters.budget = budget
  if (typeof client === 'string' && Object.hasOwn(clients, client)) filters.client = client
}

// Keep static HTML complete for readers without JS. Apply incoming shortcuts after hydration.
onMounted(() => {
  applyPreset()
  const previous = history.state?.planExplorer
  if (previous?.path === route.fullPath) {
    Object.assign(filters, previous.filters)
    selected.value = previous.selected
    showFilters.value = previous.showFilters
    nextTick(() => {
      for (const row of document.querySelectorAll<HTMLDetailsElement>('#plan-results details')) {
        if (previous.open.includes(row.id)) row.open = true
      }
    })
  }
  else {
    nextTick(openCitedPlan)
  }
  ready.value = true
})
watch([() => route.query.budget, () => route.query.client], applyPreset)

// Save only to this browser history entry so Back restores context without sharing search text.
function remember(event: MouseEvent) {
  if (!ready.value || !(event.target instanceof Element)) return
  const link = event.target.closest('a')
  if (!link || link.target === '_blank' || link.pathname === route.path) return
  const open = Array.from(document.querySelectorAll('#plan-results details[open]'), row => row.id)
  const planExplorer = {
    path: route.fullPath, filters: { ...filters }, selected: [...selected.value],
    showFilters: showFilters.value, open,
  }
  history.replaceState({ ...history.state, planExplorer }, '')
}

// Keep a single plan addressable even when the link opens outside the filter UI.
async function openCitedPlan() {
  const anchor = route.hash.slice(1)
  if (!anchor.startsWith('plan-') || !props.plans.some(item => anchor === 'plan-' + item.id)) return
  // A same-page citation may point outside the current selection.
  const budget = route.query.budget === 'traffic' ? 'traffic' : ''
  if (!results.value.some(item => anchor === 'plan-' + item.id)
    || (filters.budget === 'traffic') !== (budget === 'traffic')) {
    Object.assign(filters, defaults)
    filters.budget = budget
    await nextTick()
  }
  const row = document.getElementById(anchor)
  if (row instanceof HTMLDetailsElement) row.open = true
}

watch([() => route.hash, () => route.query.budget], openCitedPlan, { flush: 'post' })

function reset() {
  Object.assign(filters, defaults)
  if (route.query.budget || route.query.client) {
    const { budget, client, ...query } = route.query
    void router.replace({ path: route.path, query, hash: '#plans' })
  }
  searchInput.value?.focus({ preventScroll: true })
}

const entries = computed(() => props.plans.flatMap(plan => {
  const subscription = subscriptions.value[plan.id]
  const primary = planEntry(plan, subscription)
  const extra = trafficVariant(plan)
  return extra ? [primary, planEntry(extra, subscription)] : [primary]
}))
const regions = computed(() => [...new Set(entries.value.flatMap(item => item.subscription?.regions ?? []))])
const results = computed(() => {
  const { query, budget, client, region, devices, volume, proof, sort } = filters
  const search = normalizeAirportQuery(query)
  const filtered = entries.value.filter(item => {
    const { fact, monthly, gb, subscription } = item
    if (item.key !== item.id && budget !== 'traffic') return false
    if (!item.search.includes(search)) return false
    if (client === 'clash' || client === 'shadowrocket') {
      if (subscription?.group !== 'supported' || !item.apps?.[client]) return false
    }
    else if (client && (subscription?.group ?? 'unknown') !== client) return false
    if (region && !subscription?.regions.includes(region)) return false
    if (devices && fact.devices !== 'unlimited'
      && (devices === 'unlimited' || !fact.devices || fact.devices < Number(devices))) return false
    if (volume && (!gb || gb < Number(volume))) return false
    if (proof === 'sample' ? !fact.sample : proof && fact.couponState !== proof) return false
    switch (budget) {
      case 'monthly': return monthly !== null
      case 'under10': return monthly !== null && monthly <= 10
      case 'under20': return monthly !== null && monthly <= 20
      case 'traffic': return fact.cycle === 'once'
      case 'unknown': return fact.cycle === 'unknown'
      default: return true
    }
  })
  if (!sort) return filtered
  const key = sort === 'cost' ? 'cost' : 'monthly'
  return filtered.sort((a, b) => {
    const left = a[key]
    const right = b[key]
    if (left === null || right === null) return Number(left === null) - Number(right === null)
    return sort === 'descending' ? right - left : left - right
  })
})
const compared = computed(() => entries.value.filter(item => selected.value.includes(item.key)))
function viewComparison() {
  compare.value?.focus({ preventScroll: true })
  compare.value?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="plan-explorer" @click.capture="remember">
    <fieldset class="pe-controls" :class="{ expanded: showFilters }" :disabled="!ready" aria-label="筛选和排序">
      <div class="pe-fields">
        <label class="pe-search">
          <span>搜索服务商</span>
          <span class="pe-input">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
            <input ref="searchInput" v-model="filters.query" type="search" placeholder="名称或优惠码" aria-controls="plan-results">
          </span>
        </label>
        <button class="pe-filter-toggle" type="button" :aria-expanded="showFilters" aria-controls="plan-filter-options" @click="showFilters = !showFilters">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 6h6m4 0h6M2 14h9m4 0h3"/><circle cx="10" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>
          {{ showFilters ? '收起' : '筛选' }}
        </button>
        <div id="plan-filter-options" class="pe-selectors">
          <label>预算与周期
            <select id="pe-budget" v-model="filters.budget">
              <option value="">默认参考档</option>
              <option v-for="(label, key) in budgets" :key="key" :value="key">{{ label }}</option>
            </select>
          </label>
          <label>客户端
            <select id="pe-client" v-model="filters.client">
              <option value="">全部订阅方式</option>
              <option v-for="(label, key) in clients" :key="key" :value="key">{{ label }}</option>
            </select>
          </label>
          <label>节点地区
            <select id="pe-region" v-model="filters.region">
              <option value="">所有地区</option>
              <option v-for="region in regions" :key="region" :value="region">{{ region }}</option>
            </select>
          </label>
          <label>同时在线
            <select id="pe-devices" v-model="filters.devices">
              <option value="">全部设备数</option>
              <option value="2">至少 2 台</option>
              <option value="3">至少 3 台</option>
              <option value="unlimited">标注不限台数</option>
            </select>
          </label>
          <label>按倍率估计可传
            <select id="pe-volume" v-model="filters.volume">
              <option value="">全部用量</option>
              <option v-for="n in [20, 50, 100, 200]" :key="n" :value="String(n)">至少 {{ n }}GB</option>
            </select>
          </label>
          <label>核对记录
            <select id="pe-proof" v-model="filters.proof">
              <option value="">全部记录</option>
              <option value="sample">本文有测速样本</option>
              <option v-for="(label, key) in coupons" :key="key" :value="key">{{ label }}</option>
            </select>
          </label>
          <label>排列方式
            <select id="pe-sort" v-model="filters.sort">
              <option value="">{{ fullDirectory ? '机场名录顺序' : '文章收录顺序' }}</option>
              <option value="ascending">月价从低到高</option>
              <option value="descending">月价从高到低</option>
              <option value="cost">每 100GB 成本升序</option>
            </select>
          </label>
        </div>
      </div>
      <div v-if="activeLabels" class="pe-active">{{ activeLabels }}</div>
      <p v-if="filters.volume || filters.sort === 'cost'" class="pe-sort-note">估计可传量 = 标称额度 ÷ 所选线路倍率。流量筛选排除倍率未知的套餐。按每 100GB 成本排序时，仅可折算的月付档参与比价。</p>
      <p v-else-if="filters.sort || filters.budget.startsWith('under')" class="pe-sort-note">按本档月付原价比较，含体验档。一次性流量包和待核报价在排序时列在最后。</p>
      <p v-if="filters.budget === 'traffic'" class="pe-sort-note">每家列一个总量包，部分有 365 天期限。用券资格、设备数和倍率单独核对，月付条件不沿用。</p>
      <p v-if="filters.region || filters.client" class="pe-sort-note">地区取自品牌资料。指定 Clash 或 Shadowrocket 时，只列有导入或配置记录的品牌，实际连接待测。</p>
    </fieldset>

    <div class="pe-result-bar">
      <div class="pe-count">
        <span role="status" aria-live="polite">显示 <strong>{{ results.length }}</strong> / {{ plans.length }} 家</span>
        <button v-if="changed" type="button" @click="reset">重置</button>
      </div>
      <div class="pe-actions">
        <button v-if="results.length" type="button" :disabled="!ready" @click="exportPlans(results, route.path)">导出 CSV</button>
        <a href="#samples">测速样本 <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div v-if="results.length" id="plan-results" class="pe-list">
      <div class="pe-columns pe-heading" aria-hidden="true">
        <span>服务商 / 订阅方式</span><span>原价 / 标称流量</span><span>本档限制</span><span>优惠与核价日期</span><span class="pe-check">对比</span><span />
      </div>
      <details v-for="item in results" :id="'plan-' + item.id" :key="item.key" :data-id="item.id" class="pe-entry">
        <summary class="pe-columns">
          <span class="pe-provider">
            <BrandMark :name="item.brand?.name ?? item.name" :src="item.brand?.src ?? item.logo" />
            <span><strong>{{ item.brand?.name ?? item.name }}</strong><span class="pe-note">{{ item.client }}</span></span>
          </span>
          <span class="pe-quote">
            <span v-if="item.fact.price" class="pe-price"><b>¥{{ item.fact.price }}</b><small>{{ item.unit }}</small></span>
            <span v-else>待核价</span>
            <span v-if="item.fact.gb">{{ item.fact.gb }}GB</span>
            <span v-if="item.gb" class="pe-note">{{ item.fact.rate }} 倍约可传 {{ item.gb }}GB<span v-if="item.cost"> · ¥{{ item.cost.toFixed(2) }}/100GB</span></span>
            <span v-else class="pe-note">{{ item.devices }}</span>
          </span>
          <span class="pe-limit">{{ item.fact.limit }}</span>
          <span class="pe-promo">
            <span :class="{ 'pe-verified': item.fact.couponState === 'passed' }">{{ coupons[item.fact.couponState] }}</span>
            <span class="pe-note">{{ item.fact.verified }}</span>
          </span>
          <label class="pe-check" @click.stop>
            <input v-model="selected" :value="item.key" type="checkbox" :aria-label="'对比' + item.name"
                   :disabled="!ready || (selected.length >= 3 && !selected.includes(item.key))">
            <span>对比</span>
          </label>
          <span class="pe-toggle" aria-hidden="true"></span>
        </summary>
        <div class="pe-expanded">
          <dl class="pe-facts">
            <div><dt>{{ item.fact.tier }}</dt><dd>{{ item.priceText }}</dd></div>
            <div><dt>优惠说明</dt><dd>{{ item.coupon }}</dd></div>
            <div><dt>使用条件 · {{ item.devices }}</dt><dd>{{ item.fact.rateNote || item.features }}</dd></div>
            <div><dt>核对记录</dt><dd>{{ item.evidence }}</dd></div>
            <div v-if="item.apps"><dt>客户端记录</dt><dd>{{ item.apps.note }}</dd></div>
            <div v-if="item.monitor">
              <dt>{{ item.status }} · 仅测网页</dt>
              <dd>{{ item.monitor.source }} · {{ item.monitor.checkedAt }}<span v-if="item.monitor.history">，近 30 天共 {{ item.monitor.history }} 次成功</span></dd>
            </div>
          </dl>
          <div class="pe-links">
            <a v-if="fullDirectory" class="no-icon pe-primary" :href="item.inviteUrl" rel="sponsored nofollow noopener noreferrer" target="_blank" :aria-label="'前往' + item.name + '注册（推广链接）'">
              <span class="external-arrow">前往官网注册</span>
            </a>
            <RouteLink class="pe-report" :class="{ 'pe-primary': !fullDirectory }" :to="item.reviewUrl">{{ item.reviewLabel }} <span aria-hidden="true">→</span></RouteLink>
            <RouteLink v-if="item.subscription && !item.subscriptionOnly" :to="'/posts/airport-subscription-clients-regions/#' + item.subscription.anchor">客户端与地区</RouteLink>
            <a :href="route.path + item.citation">本档链接</a>
            <RouteLink v-if="item.monitor" :to="'/status/#airport-' + item.id">入口记录</RouteLink>
            <a v-if="item.fact.sample" :href="item.fact.sample" rel="noopener" target="_blank">第三方测速</a>
            <a v-if="!fullDirectory" class="no-icon" :href="item.inviteUrl" rel="sponsored nofollow noopener" target="_blank"><span class="external-arrow">站外邀请入口</span></a>
          </div>
        </div>
      </details>
    </div>
    <div v-else id="plan-results" class="pe-empty">
      <strong>没有匹配的套餐</strong>
      <p>资料不完整的套餐会从相应筛选中排除。试试放宽用量或设备条件。</p>
      <button type="button" @click="reset">清除筛选</button>
    </div>
    <div v-if="selected.length" class="pe-tray">
      <span aria-live="polite">已选 {{ selected.length }} / 3 档</span>
      <span class="pe-names">{{ compared.map(i => i.brand?.name ?? i.name).join('、') }}</span>
      <button type="button" @click="selected = []">清空</button>
      <button v-if="selected.length >= 2" type="button" class="pe-view" @click="viewComparison">查看对比</button>
      <span v-else>再选一档对比</span>
    </div>
    <section v-if="compared.length >= 2" id="pe-compare" ref="compare" tabindex="-1" aria-label="套餐对比">
      <div class="pe-matrix" role="table" aria-label="所选套餐逐项对照" :style="{ '--pe-size': compared.length }">
        <div role="row" class="pe-matrix-head">
          <span role="columnheader">套餐对比</span>
          <span v-for="item in compared" :key="item.key" role="columnheader">{{ item.brand?.name ?? item.name }}</span>
        </div>
        <div v-for="(_, key) in compared[0].comparison" :key="key" role="row">
          <span role="rowheader">{{ key }}</span>
          <span v-for="item in compared" :key="item.key" role="cell">{{ item.comparison[key] }}</span>
        </div>
      </div>
      <p class="pe-sort-note">以标价计算，未扣首单优惠。仅按标注倍率估算，换线路可能影响实际用量。网页检测仅反映入口响应。</p>
      <a href="#plans">返回套餐筛选 ↑</a>
    </section>
  </div>
</template>

<style>
.vp-doc .plan-explorer {
  --pe-gutter: clamp(14px, 2vw, 24px);
  color: var(--sellvpn-c-ink);
  font-size: 15px;
  line-height: 1.55;
}
.plan-explorer .pe-controls {
  min-width: 0;
  padding: 16px var(--pe-gutter);
  margin: 0;
  border: 1px solid var(--sellvpn-c-line);
  border-radius: 12px;
  background: var(--sellvpn-c-soft);
}
.plan-explorer .pe-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px 18px;
}
.plan-explorer .pe-selectors { display: contents; }
.plan-explorer .pe-filter-toggle { display: none; }
.plan-explorer .pe-fields label {
  display: grid;
  min-width: 0;
  gap: 5px;
  color: var(--sellvpn-c-muted);
  font-size: .8rem;
  font-weight: 630;
}
.plan-explorer .pe-input, .plan-explorer .pe-fields select {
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
.plan-explorer .pe-fields select { appearance: auto; cursor: pointer; }
.plan-explorer .pe-input svg { width: 17px; height: 17px; flex: none; color: var(--sellvpn-c-muted); }
.plan-explorer .pe-input input { width: 100%; min-width: 0; height: 40px; color: inherit; outline: 0; font: inherit; }
.plan-explorer .pe-input input::placeholder { color: var(--sellvpn-c-muted); opacity: .9; }
.plan-explorer .pe-input:focus-within, .plan-explorer .pe-fields select:focus-visible, .plan-explorer .pe-entry summary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.plan-explorer .pe-result-bar, .plan-explorer .pe-links { display: flex; align-items: center; gap: 8px; }
.plan-explorer .pe-count button { min-height: 36px; font-size: .85rem; cursor: pointer; }
.plan-explorer .pe-count button, .plan-explorer .pe-empty button { color: var(--vp-c-brand-1); font-weight: 620; }
.plan-explorer .pe-sort-note { margin: 12px 0 0; color: var(--sellvpn-c-muted); font-size: .82rem; }
.plan-explorer .pe-entry { scroll-margin-top: 124px; }
.plan-explorer .pe-active { display: none; }
.plan-explorer .pe-actions { display: flex; gap: 14px; align-items: center; }
.plan-explorer .pe-actions button { min-height: 36px; font-weight: 620; color: var(--sellvpn-c-accent); }
.plan-explorer .pe-actions button:hover { text-decoration: underline; }
.plan-explorer .pe-result-bar { justify-content: space-between; margin: 16px 0 8px; font-size: .85rem; color: var(--sellvpn-c-muted); }
.plan-explorer .pe-count { display: flex; flex-wrap: wrap; align-items: center; gap: 0 9px; }
.plan-explorer .pe-result-bar strong { color: var(--sellvpn-c-ink); font-size: 1.04rem; font-variant-numeric: tabular-nums; }
.plan-explorer .pe-result-bar a { display: inline-flex; align-items: center; min-height: 36px; gap: 6px; }
.plan-explorer .pe-list, .plan-explorer .pe-empty { border: 1px solid var(--sellvpn-c-line); border-radius: 12px; background: var(--sellvpn-c-panel); }
.plan-explorer .pe-columns {
  display: grid;
  grid-template-columns: minmax(165px, 1fr) 1.2fr 1.35fr minmax(110px, .8fr) 44px 24px;
  align-items: center;
  gap: clamp(8px, 1.4vw, 22px);
  padding: 13px var(--pe-gutter);
}
.plan-explorer .pe-heading { border-radius: 12px 12px 0 0; background: var(--sellvpn-c-soft); color: var(--sellvpn-c-muted); font-size: .78rem; font-weight: 650; }
.plan-explorer .pe-entry { margin: 0; padding: 0; border-top: 1px solid var(--sellvpn-c-line); }
.plan-explorer .pe-entry summary { min-height: 66px; margin: 0; list-style: none; cursor: pointer; }
.plan-explorer .pe-entry summary::-webkit-details-marker { display: none; }
.plan-explorer .pe-entry summary:hover, .plan-explorer .pe-entry[open] { background: var(--vp-c-brand-soft); }
.plan-explorer .pe-entry:last-child, .plan-explorer .pe-entry:last-child:not([open]) summary { border-radius: 0 0 12px 12px; }
.plan-explorer .pe-provider { display: flex; align-items: center; gap: 10px; min-width: 0; }
.plan-explorer .pe-provider strong { font-size: 1rem; color: var(--sellvpn-c-ink); line-height: 1.4; }
.plan-explorer .pe-quote { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
.plan-explorer .pe-price { white-space: nowrap; color: var(--sellvpn-c-ink); font-variant-numeric: tabular-nums; }
.plan-explorer .pe-price b { font-size: 1.08rem; font-weight: 690; }
.plan-explorer .pe-price small { padding-left: 2px; font-size: .78rem; color: var(--sellvpn-c-muted); }
.plan-explorer .pe-note { display: block; margin-top: 2px; color: var(--sellvpn-c-muted); font-size: .84rem; overflow-wrap: anywhere; }
.plan-explorer .pe-toggle { display: grid; width: 30px; height: 30px; place-items: center; color: var(--vp-c-brand-1); }
.plan-explorer .pe-toggle::before {
  content: '';
  width: 8px;
  height: 8px;
  border: solid currentColor;
  border-width: 0 1.6px 1.6px 0;
  transform: translateY(-2px) rotate(45deg);
}
.plan-explorer .pe-entry[open] .pe-toggle { transform: rotate(180deg); }
.plan-explorer .pe-expanded { padding: 0 var(--pe-gutter) 16px; }
.plan-explorer .pe-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 12px 24px; margin: 0; padding: 14px 0 6px; border-top: 1px solid var(--sellvpn-c-line); }
.plan-explorer .pe-facts dt { font-size: .77rem; color: var(--sellvpn-c-muted); }
.plan-explorer .pe-facts dd { margin: 3px 0 0; font-size: .91rem; }
.plan-explorer .pe-links { flex-wrap: wrap; gap: 10px 20px; padding-top: 8px; }
.plan-explorer .pe-links a, .plan-explorer .pe-result-bar a { color: var(--vp-c-brand-1); font-size: .85rem; font-weight: 620; text-decoration: none; }
.plan-explorer .pe-links a { display: inline-flex; align-items: center; min-height: 36px; gap: 6px; }
.plan-explorer .pe-links a.pe-primary { padding: 3px 12px; color: var(--sellvpn-c-panel); border-radius: 5px; background: var(--vp-c-brand-1); }
.plan-explorer .pe-links a:hover, .plan-explorer .pe-result-bar a:hover { text-decoration: underline; }
.plan-explorer .pe-empty { padding: 28px 18px; text-align: center; }
.plan-explorer .pe-empty p { margin: 4px 0; color: var(--sellvpn-c-muted); font-size: .91rem; }
.plan-explorer .pe-empty button { min-height: 40px; }
.plan-explorer .pe-quote .pe-note { flex-basis: 100%; }
.plan-explorer .pe-limit, .plan-explorer .pe-promo { font-size: .89rem; }
.plan-explorer .pe-verified { color: var(--sellvpn-c-accent); font-weight: 650; }
.plan-explorer .pe-check { display: grid; justify-items: center; align-items: center; }
.plan-explorer label.pe-check { min-height: 44px; cursor: pointer; }
.plan-explorer .pe-check input { width: 18px; height: 18px; margin: 0; cursor: inherit; accent-color: var(--sellvpn-c-accent); }
.plan-explorer .pe-check span { display: none; }
.plan-explorer .pe-tray {
  position: sticky;
  bottom: 12px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  width: fit-content;
  max-width: 100%;
  margin: 12px auto;
  padding: 6px 16px;
  border: 1px solid var(--sellvpn-c-accent);
  border-radius: 10px;
  background: var(--sellvpn-c-panel);
  box-shadow: 0 4px 16px #123d4520;
  font-size: .88rem;
}
.plan-explorer .pe-tray button { min-height: 38px; color: var(--sellvpn-c-accent); font-weight: 650; }
.plan-explorer .pe-tray .pe-view { background: var(--sellvpn-c-accent); color: var(--sellvpn-c-panel); padding-inline: 14px; border-radius: 6px; }
.plan-explorer #pe-compare { scroll-margin-top: 88px; }
.plan-explorer .pe-matrix { border: 1px solid var(--sellvpn-c-line); border-radius: 10px; }
.plan-explorer .pe-matrix [role=row] {
  display: grid;
  grid-template-columns: minmax(100px, .7fr) repeat(var(--pe-size), minmax(0, 1fr));
  border-bottom: 1px solid var(--sellvpn-c-line);
  padding: 9px 16px;
  gap: 12px;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
.plan-explorer .pe-matrix [role=row]:last-child { border-bottom: 0; }
.plan-explorer .pe-matrix [role=rowheader], .plan-explorer .pe-names { color: var(--sellvpn-c-muted); }
.plan-explorer .pe-matrix-head { border-radius: 10px 10px 0 0; background: var(--sellvpn-c-soft); font-weight: 680; }
@media (max-width: 960px) {
  .plan-explorer .pe-heading { display: none; }
  .plan-explorer .pe-entry:first-of-type { border-top: 0; }
  .plan-explorer .pe-entry summary {
    grid-template-columns: minmax(0, 1fr) 1fr 1fr auto 20px;
    grid-template-areas: 'name price promo select toggle' 'limit limit limit select toggle';
    gap: 4px 12px;
  }
  .plan-explorer .pe-provider { grid-area: name; gap: 8px; }
  .plan-explorer .pe-quote { grid-area: price; gap: 0 6px; }
  .plan-explorer .pe-promo { grid-area: promo; }
  .plan-explorer .pe-limit { grid-area: limit; }
  .plan-explorer label.pe-check { grid-area: select; gap: 3px; font-size: .77rem; color: var(--sellvpn-c-muted); }
  .plan-explorer .pe-check span { display: inline; }
  .plan-explorer .pe-toggle { grid-area: toggle; width: 18px; }
}
@media (max-width: 700px) {
  .plan-explorer .pe-fields { grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 8px; }
  .plan-explorer .pe-filter-toggle {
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
  .plan-explorer .pe-controls:not(.expanded) .pe-active { display: block; margin-top: 10px; font-weight: 620; color: var(--sellvpn-c-accent); font-size: .86rem; }
  .plan-explorer .pe-result-bar { flex-wrap: wrap; }
  .plan-explorer .pe-filter-toggle svg { width: 17px; height: 17px; }
  .plan-explorer .pe-selectors { display: grid; grid-column: 1 / -1; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .plan-explorer .pe-controls:not(.expanded) .pe-selectors { display: none; }
  .plan-explorer .pe-fields select { padding-inline: 6px; font-size: .84rem; }
  .plan-explorer .pe-input input { font-size: 16px; }
  .plan-explorer .pe-result-bar { margin-top: 8px; }
  .plan-explorer .pe-controls { padding: 12px; }
  .plan-explorer .pe-entry summary {
    grid-template-columns: minmax(0, 1fr) auto 20px;
    grid-template-areas: 'name select toggle' 'price price price' 'limit limit limit' 'promo promo promo';
    gap: 5px 10px;
    padding: 10px 14px 13px;
  }
  .plan-explorer .pe-check { display: flex; width: 54px; justify-content: space-between; }
  .plan-explorer .pe-quote .pe-note { flex-basis: auto; }
  .plan-explorer .pe-limit { font-size: .9rem; }
  .plan-explorer .pe-promo { display: flex; align-items: baseline; gap: 8px; font-size: .82rem; }
  .plan-explorer .pe-note { font-size: .8rem; }
  .plan-explorer .pe-facts { display: block; padding-block: .5rem 0; }
  .plan-explorer .pe-facts > div { margin-bottom: 7px; }
  .plan-explorer .pe-facts dd { font-size: .875rem; }
  .plan-explorer .pe-links { gap: 4px 16px; }
  .plan-explorer .pe-names { display: none; }
  .plan-explorer .pe-tray { bottom: 76px; gap: 10px; padding: 5px 10px; font-size: .82rem; }
  .plan-explorer .pe-tray .pe-view { padding-inline: 9px; }
  .plan-explorer .pe-matrix [role=row] { grid-template-columns: repeat(var(--pe-size), minmax(0, 1fr)); gap: 4px 8px; padding: 9px; font-size: .84rem; }
  .plan-explorer .pe-matrix [role=row] > span:first-child { grid-column: 1 / -1; font-size: .78rem; }
}
@media (scripting: none) {
  .plan-explorer .pe-controls, .plan-explorer .pe-check, .plan-explorer .pe-actions button { display: none; }
  .plan-explorer .pe-toggle { grid-column: -2; }
}
</style>
