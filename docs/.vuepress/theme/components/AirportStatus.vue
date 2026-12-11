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
  const hostname = new URL(airport.entryUrl).hostname
  return {
    airport,
    observation,
    rate: rates.get(airport.id),
    directIp: observation?.isIpEntry ?? (/^\d+(\.\d+){3}$/.test(hostname) || hostname.startsWith('[')),
  }
})
const checked = rows.filter(row => row.observation)
const accessible = checked.filter(row => row.observation?.available)
const changes: StatusChange[] = changelog.slice(-50).reverse()

function utcMinute(time: string) {
  return time.slice(0, 16).replace('T', ' ')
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
      <span>最近一轮 <time :datetime="latest.checkedAt">{{ utcMinute(latest.checkedAt) }} UTC</time></span>
      <span>{{ latest.source === 'github-actions' ? 'GitHub Actions 境外服务器' : '本地检测' }}</span>
    </p>
    <div class="status-scroll" role="region" aria-label="机场入口检测结果" tabindex="0">
      <table class="status-table">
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
            <td>
              <a :href="airport.entryUrl" target="_blank" rel="sponsored nofollow noopener">{{ airport.name }}</a>
              <small v-if="directIp">IP 直连入口</small>
            </td>
            <td>
              <template v-if="observation">
                <strong class="status-result" :class="{ 'is-down': !observation.available }">
                  {{ observation.available ? '可访问' : '无法访问' }}
                </strong>
                <small>{{ responseDetail(observation) }}</small>
              </template>
              <span v-else>待检测</span>
            </td>
            <td>
              <template v-if="rate && rate.checks > 0 && rate.availabilityPct !== null">
                {{ rate.availabilityPct }}%
                <small>{{ rate.availableChecks }} / {{ rate.checks }} 次成功</small>
              </template>
              <span v-else>暂无样本</span>
            </td>
            <td>
              <time v-if="observation" :datetime="observation.checkedAt">{{ utcMinute(observation.checkedAt) }}</time>
              <span v-else>—</span>
            </td>
            <td><RouteLink :to="airport.reviewPath" :aria-label="airport.name + '站内测评'">查看测评</RouteLink></td>
          </tr>
        </tbody>
      </table>
    </div>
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
.status-scroll { max-width: 100%; overflow-x: auto; }
.vp-doc-container .vp-doc.plume-content .status-table { display: table; width: 100%; margin: 0; }
.status-table small { display: block; line-height: 1.45; overflow-wrap: anywhere; }
.status-table td { vertical-align: top; }
.status-table time, .status-table td:nth-child(3) { font-variant-numeric: tabular-nums; }
.status-result { color: var(--sellvpn-c-accent); }
.status-result.is-down { color: #963c28; }
[data-theme="dark"] .status-result.is-down { color: #ffb29c; }
.status-changes time { margin-inline-end: .45em; font-variant-numeric: tabular-nums; }
</style>
