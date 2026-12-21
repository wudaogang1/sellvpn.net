<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouteLink, usePageData } from 'vuepress/client'
import { normalizeAirportQuery } from '../../airportSearch'
import { clientEvidence } from '../../clientEvidence'
import type { HomeAirport } from '../../homeAirports'
import { groupLabels, useSubscriptions } from '../../subscriptionGroups'
import BrandMark from './BrandMark.vue'

const page = usePageData<{ homeAirports: HomeAirport[] }>()
const subscriptions = useSubscriptions()
const subscriptionOptions = {
  supported: '支持',
  conditional: '有条件',
  limited: '受限',
  unknown: '待核实',
} satisfies Record<keyof typeof groupLabels, string>
// 首页还覆盖套餐对比表以外的服务商。依据订阅与客户端对照页，优先采用导入菜单记录。
const bothInMenu = new Set(['flybit', 'jiuyun', 'wenlianyun', 'jisucloud'])
const bothInGuidesOrHistory = new Set([
  'miaomiaoyun', 'yihao-one', 'jinyun', 'pandacloud', 'baoyun', 'xinghuayun', 'andy', 'ssone',
])

function clientPriority(id: string, group: keyof typeof groupLabels) {
  if (id === 'wangjikuai') return -2
  if (id === 'xxyun') return -1
  if (group !== 'supported') return 3
  const apps = clientEvidence[id]
  if ((apps?.clash && apps.shadowrocket) || bothInMenu.has(id)) return 0
  return bothInGuidesOrHistory.has(id) ? 1 : 2
}

const airports = computed(() => (page.value.homeAirports ?? []).map(airport => {
  const parts = airport.name.match(/^(.+?)([（(])([^（）()]+)([）)])$/u)
  return {
    ...airport,
    subscription: subscriptions.value[airport.id]?.group ?? 'unknown',
    mainName: parts?.[1] ?? airport.name,
    open: parts?.[2],
    alias: parts?.[3],
    close: parts?.[4],
  }
}))
const query = ref('')
const group = ref('')
const subscription = ref('')
const filtered = computed(() => Boolean(query.value || group.value || subscription.value))
const ready = ref(false)
const input = ref<HTMLInputElement>()

onMounted(() => { ready.value = true })

const groups = computed(() => [...new Set(airports.value.map(airport => airport.group).filter(Boolean))])
// Keep the existing editorial order within each tier and leave the filter options unchanged.
const orderedAirports = computed(() => [...airports.value].sort((a, b) =>
  clientPriority(a.id, a.subscription) - clientPriority(b.id, b.subscription),
))
const results = computed(() => {
  const term = normalizeAirportQuery(query.value)
  return orderedAirports.value.filter(airport => {
    if (group.value && airport.group !== group.value) return false
    if (subscription.value && airport.subscription !== subscription.value) return false
    return [airport.name, ...(airport.aliases ?? [])].some(name => normalizeAirportQuery(name).includes(term))
  })
})

function clear() {
  query.value = ''
  group.value = ''
  subscription.value = ''
  input.value?.focus()
}
</script>

<template>
  <section id="airports" class="sv-section home-airports" aria-labelledby="airport-heading">
    <div class="airport-head">
      <div class="airport-heading">
        <h2 id="airport-heading">全部机场</h2>
        <span role="status" aria-live="polite" aria-atomic="true" class="airport-count">
          {{ filtered ? results.length + ' / ' : '' }}{{ airports.length }} 家
        </span>
        <button v-if="filtered" type="button" class="airport-clear" @click="clear">重置</button>
      </div>
      <div class="airport-controls">
        <label class="airport-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
          <input ref="input" v-model="query" type="search" aria-label="搜索机场名称或别名" placeholder="名称或别名" aria-controls="airport-list" :disabled="!ready">
        </label>
        <select v-model="group" aria-label="按资料类型筛选机场" aria-controls="airport-list" :disabled="!ready">
          <option value="">全部资料类型</option>
          <option v-for="category in groups" :key="category" :value="category">{{ category }}</option>
        </select>
      </div>
    </div>
    <div class="airport-filter-row">
      <div class="airport-subscriptions" role="radiogroup" aria-labelledby="subscription-heading">
        <span id="subscription-heading">通用订阅</span>
        <label>
          <input v-model="subscription" type="radio" name="home-subscription" value="" aria-controls="airport-list" :disabled="!ready">
          <span>全部</span>
        </label>
        <label v-for="(option, key) in subscriptionOptions" :key="key">
          <input v-model="subscription" type="radio" name="home-subscription" :value="key" aria-controls="airport-list" :disabled="!ready">
          <span>{{ option }}</span>
        </label>
      </div>
      <p class="airport-evidence">
        <RouteLink to="/posts/airport-subscription-clients-regions/#by-subscription"><time datetime="2026-12-09">12 月 9 日</time>订阅记录</RouteLink>
        <span><RouteLink to="/status/">官网入口监测</RouteLink>仅查网页响应。</span>
      </p>
    </div>
    <p class="airport-invite-note">点击名称会在新标签页打开邀请入口。通过邀请链接购买，本站可能获得佣金。<RouteLink to="/affiliate-disclosure/">联盟披露</RouteLink></p>
    <ul v-if="results.length" id="airport-list" class="airport-list" role="list">
      <li v-for="airport in results" :key="airport.id" :data-id="airport.id" class="airport-item">
        <BrandMark :name="airport.name" :src="airport.logo" />
        <div class="airport-info">
          <component
            :is="airport.inviteUrl ? 'a' : RouteLink"
            class="airport-name no-icon"
            v-bind="airport.inviteUrl
              ? { href: airport.inviteUrl, target: '_blank', rel: 'sponsored nofollow noopener' }
              : { to: airport.reviewUrl || airport.subscriptionUrl }"
            :aria-label="airport.name + (airport.inviteUrl ? '邀请入口（新标签页打开）' : '资料')"
          >
            <span :class="{ 'external-arrow': airport.inviteUrl && !airport.alias }">{{ airport.mainName }}</span>
            <span v-if="airport.alias" class="airport-alias" :class="{ 'external-arrow': airport.inviteUrl }"><span class="alias-bracket">{{ airport.open }}</span>{{ airport.alias }}<span class="alias-bracket">{{ airport.close }}</span></span>
          </component>
          <span class="airport-subscription">{{ airport.subscription === 'limited' ? '通用订阅受限' : groupLabels[airport.subscription] }}</span>
          <div class="airport-info-links">
            <RouteLink v-if="airport.reviewUrl && airport.inviteUrl" :to="airport.reviewUrl" :aria-label="airport.name + '站内测评'">测评</RouteLink>
            <RouteLink v-if="airport.subscriptionUrl && (airport.inviteUrl || airport.reviewUrl)" :to="airport.subscriptionUrl" :aria-label="airport.name + '订阅与节点地区'">订阅资料</RouteLink>
          </div>
        </div>
      </li>
    </ul>
    <div v-else id="airport-list" class="airport-empty">
      <strong>没有找到匹配的机场</strong>
      <button type="button" @click="clear">清除条件，查看全部</button>
    </div>
  </section>
</template>

<style scoped>
.airport-head, .airport-heading, .airport-controls, .airport-search, .airport-info-links,
.airport-filter-row, .airport-subscriptions, .airport-evidence {
  display: flex;
  align-items: center;
}
.airport-head { justify-content: space-between; flex-wrap: wrap; gap: 12px 24px; }
.airport-filter-row {
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 18px;
  margin-top: 12px;
}
.airport-subscriptions {
  flex-wrap: wrap;
  gap: 2px 4px;
  color: var(--sellvpn-c-muted);
  font-size: .875rem;
}
#subscription-heading { margin-right: 8px; }
.airport-subscriptions label { position: relative; cursor: pointer; }
.airport-subscriptions input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}
.airport-subscriptions label span {
  display: flex;
  align-items: center;
  min-height: 36px;
  padding-inline: 12px;
  border-radius: 7px;
}
.airport-subscriptions label:hover span { color: var(--vp-c-brand-1); }
.airport-subscriptions input:checked + span {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  font-weight: 650;
}
.airport-subscriptions input:focus-visible + span {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.airport-subscriptions input:disabled { cursor: default; }
.vp-doc .home-airports .airport-evidence {
  flex-wrap: wrap;
  gap: 0 16px;
  font-size: .83rem;
}
.vp-doc .sv-home .airport-invite-note {
  margin: 8px 0 14px;
  color: var(--sellvpn-c-muted);
  font-size: .83rem;
}
.vp-doc .home-airports :is(.airport-invite-note a, .airport-evidence a, .airport-clear) {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.airport-heading { gap: 12px; }
.airport-clear { font-size: .875rem; min-height: 32px; }
.airport-count {
  color: var(--vp-c-brand-1);
  font-size: .88rem;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.airport-controls { gap: 8px; }
.airport-search, .airport-controls select {
  min-height: 42px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 7px;
  background: var(--sellvpn-c-panel);
  color: var(--sellvpn-c-ink);
  font-size: .88rem;
}
.airport-search { width: 208px; min-width: 0; gap: 8px; }
.airport-search svg { width: 17px; height: 17px; flex: none; color: var(--sellvpn-c-muted); }
.airport-search input { width: 100%; min-width: 0; height: 40px; outline: 0; color: inherit; font: inherit; }
.airport-search input::placeholder { color: var(--sellvpn-c-muted); }
.airport-controls select { max-width: 100%; appearance: auto; cursor: pointer; }
.airport-search:focus-within, .airport-controls select:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.vp-doc .home-airports .airport-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  padding: 0;
  margin: 0;
  list-style: none;
  border: 1px solid var(--sellvpn-c-line);
  border-radius: 14px;
  background: var(--sellvpn-c-panel);
}
.vp-doc .home-airports .airport-item {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  min-width: 0;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  margin: 0;
  background: var(--sellvpn-c-panel);
  box-shadow: 1px 0 var(--sellvpn-c-line), 0 1px var(--sellvpn-c-line);
}
.airport-item:focus-within {
  z-index: 1;
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}
.airport-info { display: grid; grid-template-rows: 1fr auto auto; align-self: stretch; min-width: 0; }
.vp-doc .home-airports .airport-name {
  display: -webkit-box;
  align-self: start;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  color: var(--sellvpn-c-ink);
  font-size: 1rem;
  font-weight: 680;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.airport-name::before { position: absolute; inset: 0; content: ''; }
.airport-item:hover .airport-name, .airport-name:focus-visible { text-decoration: underline; text-underline-offset: 3px; }
.airport-subscription {
  margin-top: 3px;
  color: var(--sellvpn-c-muted);
  font-size: .79rem;
  line-height: 1.5;
}
.airport-info-links {
  flex-wrap: wrap;
  gap: 2px 8px;
  margin-top: 2px;
  color: var(--sellvpn-c-muted);
  font-size: .76rem;
  line-height: 1.65;
}
.vp-doc .home-airports .airport-info-links a {
  position: relative;
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.airport-empty { display: grid; justify-items: center; gap: 6px; padding: 30px 12px; border: 1px solid var(--sellvpn-c-line); border-radius: 10px; }
.airport-empty button { min-height: 40px; color: var(--vp-c-brand-1); text-decoration: underline; }

@media (max-width: 1080px) {
  .vp-doc .home-airports .airport-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .vp-doc .home-airports .airport-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 620px) {
  .airport-head { align-items: stretch; flex-direction: column; gap: 10px; }
  .airport-search { width: auto; flex: 1; }
  .airport-search input { font-size: 16px; }
  .airport-controls select { max-width: 45%; padding-inline: 6px; }
  .airport-filter-row { margin-top: 8px; gap: 6px; }
  .airport-subscriptions { width: 100%; justify-content: space-between; gap: 2px; font-size: .82rem; }
  #subscription-heading { margin-right: 0; }
  .airport-subscriptions label span { padding-inline: clamp(5px, 2vw, 10px); }
  .vp-doc .home-airports .airport-evidence { column-gap: 8px; font-size: .8rem; }
  .vp-doc .home-airports .airport-item { align-items: start; gap: 7px; padding: 12px 8px; }
  .vp-doc .home-airports .airport-name { font-size: .91rem; }
  .airport-alias { display: block; color: var(--sellvpn-c-muted); font-size: .82em; font-weight: 500; }
  .alias-bracket { display: none; }
  .vp-doc .home-airports .airport-info-links a { padding-block: 3px; }
}
@media (max-width: 345px) {
  .vp-doc .home-airports .airport-item { gap: 5px; padding-inline: 6px; }
  .vp-doc .home-airports .airport-name { font-size: .83rem; }
}
</style>
