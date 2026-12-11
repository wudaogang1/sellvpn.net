<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import airports from '../../../../data/airports.json'
import latest from '../../../../data/airport-status/latest.json'
import summary from '../../../../data/airport-status/summary-30d.json'
import changelog from '../../../../data/airport-status/changelog.json'

interface Observation {
  id: string
  entryUrl: string
  available: boolean
  checkedAt: string
  httpStatus: number | null
  tlsValid: boolean | null
  isIpEntry: boolean
  error: string | null
}

interface StatusChange {
  id: string
  checkedAt: string
  available: boolean
  name?: string
}

const observations = new Map<string, Observation>(latest.results.map(result => [result.id, result]))
const rates = new Map(summary.results.map(result => [result.id, result]))
const names = new Map(airports.map(airport => [airport.id, airport.name]))
const rows = airports.map(airport => {
  const last = observations.get(airport.id)
  const observation = last?.entryUrl === airport.entryUrl ? last : undefined
  const rate = rates.get(airport.id)
  const hostname = new URL(airport.entryUrl).hostname
  return {
    airport,
    observation,
    rate: rate && rate.checks > 0 && rate.availabilityPct !== null ? rate : undefined,
    directIp: observation?.isIpEntry ?? (/^\d+(\.\d+){3}$/.test(hostname) || hostname.startsWith('[')),
  }
})
const checked = rows.filter(row => row.observation)
const accessible = checked.filter(row => row.observation?.available)
const changes: StatusChange[] = changelog.slice(-50).reverse()

function shortUtcTime(time: string) {
  return time.slice(5, 16).replace('T', ' ')
}

function changeTime(time: string) {
  const [year, month, day] = time.slice(0, 10).split('-')
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日 ${time.slice(11, 16)}`
}

function responseDetail(result: Observation) {
  if (result.tlsValid === false) return 'TLS 证书校验失败'
  if (result.error === 'TOO_MANY_REDIRECTS') return '重定向次数过多'
  if (result.error === 'INVALID_REDIRECT') return '重定向地址无效'
  if (result.httpStatus !== null) return `HTTP ${result.httpStatus}`
  if (result.error === 'TIMEOUT') return '请求超时'
  if (result.error === 'ENOTFOUND' || result.error === 'EAI_AGAIN') return '域名解析失败'
  if (result.error === 'ECONNRESET') return '连接已重置'
  if (result.error === 'ECONNREFUSED') return '连接被拒绝'
  return result.error || '未收到 HTTP 响应'
}
</script>

<template>
  <section aria-labelledby="status-table-heading">
    <h2 id="status-table-heading">入口检测结果</h2>
    <p class="status-summary">
      <strong>{{ accessible.length }} / {{ checked.length }} 个已测入口可访问</strong>
      <span>最近一轮 <time :datetime="latest.checkedAt" :title="latest.checkedAt"><span class="status-year">{{ latest.checkedAt.slice(0, 5) }}</span>{{ shortUtcTime(latest.checkedAt) }} UTC</time></span>
      <span>{{ latest.source === 'github-actions' ? 'GitHub Actions 境外服务器' : '本地检测' }}</span>
    </p>
    <TableScroll label="机场入口检测结果" class="status-scroll">
      <table class="status-table" style="--table-columns: 5">
        <thead>
          <tr>
            <th scope="col">机场</th>
            <th scope="col">当前状态</th>
            <th scope="col">30 天可用率</th>
            <th scope="col">最近检测时间（UTC）</th>
            <th scope="col">测评链接</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ airport, observation, rate, directIp } in rows" :id="'airport-' + airport.id" :key="airport.id">
            <td class="status-name">
              <a :href="airport.entryUrl" target="_blank" rel="sponsored nofollow noopener">{{ airport.name }}</a>
            </td>
            <td class="status-state">
              <strong v-if="observation" class="status-result" :class="{ 'is-down': !observation.available }">
                {{ observation.available ? '可访问' : '无法访问' }}
              </strong>
              <span v-else class="status-result is-pending">待检测</span>
              <small v-if="observation || directIp" class="status-detail">
                <span v-if="directIp">IP 直连入口 </span>{{ observation && responseDetail(observation) }}
              </small>
            </td>
            <td class="status-rate">
              <span class="rate-value"><span class="status-mobile" aria-hidden="true">30 天可用率 </span>{{ rate ? rate.availabilityPct + '%' : '暂无样本' }}</span>
              <small v-if="rate" class="rate-samples">{{ rate.availableChecks }} / {{ rate.checks }} 次成功</small>
            </td>
            <td class="status-checked">
              <span class="status-mobile" aria-hidden="true">· 最近检测 </span>
              <time v-if="observation" :datetime="observation.checkedAt" :title="observation.checkedAt"><span class="status-year">{{ observation.checkedAt.slice(0, 5) }}</span>{{ shortUtcTime(observation.checkedAt) }}</time>
              <span v-else>—</span>
            </td>
            <td class="status-review">
              <RouteLink :to="airport.reviewPath" :aria-label="airport.name + '站内测评'">
                <span class="review-text">查看测评</span><span class="status-mobile" aria-hidden="true">→</span>
              </RouteLink>
            </td>
          </tr>
        </tbody>
      </table>
    </TableScroll>
  </section>
  <section aria-labelledby="changes">
    <h2 id="changes">最近状态变化</h2>
    <ul v-if="changes.length" class="status-changes">
      <li v-for="change in changes" :key="change.checkedAt + change.id">
        <time :datetime="change.checkedAt">{{ changeTime(change.checkedAt) }} UTC</time>
        {{ change.name || names.get(change.id) || change.id }} 入口{{ change.available ? '已恢复' : '无法访问' }}
      </li>
    </ul>
    <p v-else>尚无状态变化记录。首次检测建立基线，后续轮次记录入口中断或恢复。</p>
  </section>
</template>

<style scoped>
.status-summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; }
.status-summary span, .status-table small, .status-changes time { color: var(--sellvpn-c-muted); font-size: .85rem; }
.status-mobile { display: none; }
.status-table small { display: block; line-height: 1.45; }
.status-table td { vertical-align: top; }
.status-table time, .rate-samples, .rate-value { white-space: nowrap; font-variant-numeric: tabular-nums; }
.status-result { color: var(--sellvpn-c-accent); white-space: nowrap; }
.status-result.is-down { color: #963c28; }
[data-theme="dark"] .status-result.is-down { color: #ffb29c; }
.status-result.is-pending { color: var(--sellvpn-c-muted); }
.status-changes time { margin-inline-end: .45em; font-variant-numeric: tabular-nums; }

@media (max-width: 640px) {
  .status-mobile { display: inline; }
  .status-year, .review-text { display: none; }

  .vp-doc.plume-content .status-scroll .status-table {
    display: block;
    width: 100%;
    min-width: 0;
    margin: 0;
    overflow: visible;
    border: 0;
    background: none;
  }
  .status-table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .status-table tbody { display: grid; gap: 8px; }
  .vp-doc.plume-content .status-scroll .status-table tbody tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 36px;
    grid-template-areas:
      "header header review"
      "rate time time"
      "samples detail detail";
    align-items: baseline;
    gap: 4px;
    padding: 10px min(2%, 12px);
    border: 1px solid var(--sellvpn-c-line);
    border-radius: 10px;
    background: var(--sellvpn-c-panel);
  }
  .vp-doc.plume-content .status-scroll .status-table td {
    position: static;
    display: block;
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
  }
  .vp-doc.plume-content .status-scroll .status-table :is(.status-state, .status-rate) { display: contents; }
  .vp-doc .status-scroll .status-table td.status-name {
    grid-area: header;
    align-self: center;
    max-width: none;
    margin-inline-end: 4.5rem;
    font-weight: 650;
    text-wrap: balance;
  }
  .status-result {
    grid-area: header;
    align-self: center;
    justify-self: end;
    padding: 0 7px;
    border-radius: 1em;
    background: color-mix(in srgb, currentColor 12%, transparent);
    font-size: .8rem;
  }
  .rate-value { grid-area: rate; }
  .status-checked { grid-area: time; white-space: nowrap; }
  .rate-value, .status-checked { color: var(--sellvpn-c-ink); font-size: .75rem; }
  .rate-samples { grid-area: samples; }
  .status-detail { grid-area: detail; max-width: 10em; overflow-wrap: anywhere; }
  .status-table small { font-size: .75rem; }
  .status-review { grid-area: review; align-self: center; }
  .status-review a {
    display: grid;
    width: 36px;
    height: 40px;
    place-items: center;
    border: 1px solid var(--sellvpn-c-line);
    border-radius: 8px;
    text-decoration: none;
  }
}
</style>
