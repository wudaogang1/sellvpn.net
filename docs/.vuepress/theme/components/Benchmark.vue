<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vuepress/client'
import CurrentIp from './CurrentIp.vue'
import BatchProbe from './BatchProbe.vue'
import samples from '../../../../data/benchmark-history.json'

const route = useRoute()
const localTool = ref<HTMLDetailsElement>()
function revealLocalTool() {
  if (route.hash === '#local-test' && localTool.value) localTool.value.open = true
}
watch(() => route.hash, revealLocalTool)
onMounted(revealLocalTool)

const network = ref<InstanceType<typeof CurrentIp> | null>(null)
function batchBusy(value: boolean) {
  testing.value = value
  if (value) network.value?.refresh()
}
const preview = ref(false)
const batch = ref(true)
const testing = ref(false)
onMounted(() => {
  preview.value = location.origin === 'http://127.0.0.1:4197'
})

const history = [...samples].sort((a, b) => b.date.localeCompare(a.date))
const providers = [...new Set(history.map((s) => s.provider))]
const brand = ref('')
const shown = computed(() => history.filter((s) => !brand.value || s.provider === brand.value))
type Attempt = { time: string; speed: number; ms: number }
const runs = ref<Attempt[]>([])
const running = ref(false)
const message = ref('切换客户端节点后再测一次，可在本页对比。')
const progress = ref(0)
let controller: AbortController | null = null
const bytes = 4 * 1024 * 1024
async function start() {
  if (running.value) {
    controller?.abort()
    return
  }
  const c = (controller = new AbortController())
  network.value?.refresh()
  running.value = true
  progress.value = 0
  message.value = '正在连接 Cloudflare…'
  let expired = false
  const timer = setTimeout(() => {
    expired = true
    c.abort()
  }, 30000)
  try {
    const begin = performance.now()
    const res = await fetch('https://speed.cloudflare.com/__down?bytes=' + bytes, {
      signal: c.signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    const first = performance.now()
    if (!res.ok || !res.body) throw Error()
    const stream = res.body.getReader()
    let total = 0
    while (true) {
      const { value, done } = await stream.read()
      if (done) break
      total += value.length
      if (total > bytes) throw Error()
      progress.value = Math.round((100 * total) / bytes)
      message.value = '正在下载 · ' + progress.value + '%'
    }
    const elapsed = performance.now() - first
    if (total !== bytes || elapsed < 1) throw Error()
    runs.value = [
      {
        time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        speed: +((8 * total) / elapsed / 1000).toFixed(2),
        ms: Math.round(first - begin),
      },
      ...runs.value,
    ].slice(0, 10)
    message.value = '已完成 · 记录仅在当前页面保留，最多 10 次。'
  } catch {
    message.value = expired
      ? '30 秒内未完成，请检查线路后重试。'
      : c.signal.aborted
        ? '测试已停止，未计入结果。'
        : '测速未完成，请确认可访问 speed.cloudflare.com 后重试。'
  } finally {
    clearTimeout(timer)
    running.value = false
    controller = null
  }
}
function download() {
  const csv = [
    '本地时间,下载速度(Mbps),首字节时间(ms)',
    ...runs.value.map((r) => [r.time, r.speed, r.ms].join(',')),
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }))
  a.download = 'sellvpn-speed.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const repo = 'wudaogang1/airport-benchmark'
const github = 'https://github.com/' + repo
const reports = ref<string[]>([])
const selected = ref('')
const reportStatus = ref('正在查询公开日报…')
const reportUrl = computed(
  () => 'https://raw.githubusercontent.com/' + repo + '/main/' + selected.value + '/',
)
const query = new AbortController()
async function load() {
  reportStatus.value = '正在查询公开日报…'
  try {
    const res = await fetch('https://api.github.com/repos/' + repo + '/git/trees/main?recursive=1', {
      signal: AbortSignal.any([query.signal, AbortSignal.timeout(9000)]),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!res.ok) throw Error()
    const paths = new Set<string>((await res.json()).tree.map((v: { path: string }) => v.path))
    reports.value = [...paths]
      .filter((path) => /^(daily\/\d{4}-\d\d-\d\d|snapshots\/\d{4}-\d\d-\d\dT\d{6})\/report\.png$/.test(path))
      .map((p) => p.slice(0, -11))
      .filter((p) => paths.has(p + '/samples.csv'))
      .sort((a, b) => b.split('/')[1].localeCompare(a.split('/')[1]))
    selected.value = reports.value[0] || ''
    reportStatus.value = selected.value ? '' : '还没有配套的日报截图和 CSV。可先查看下方历史样本。'
  } catch {
    reportStatus.value = '暂时无法读取 GitHub 日报，历史样本仍可查看。'
  }
}
onMounted(load)
onBeforeUnmount(() => {
  controller?.abort()
  query.abort()
})
</script>
<template>
  <div class="ab">
    <CurrentIp ref="network" />
    <div v-if="preview" class="modes" role="group" aria-label="测速方式">
      <button :aria-pressed="batch" :disabled="running" @click="batch = true">订阅批量测速</button>
      <button :aria-pressed="!batch" :disabled="testing" @click="batch = false">当前线路测速</button>
    </div>
    <BatchProbe v-if="preview" v-show="batch" @busy="batchBusy" />
    <section v-show="!preview || !batch" class="test">
      <div class="bar">
        <strong>当前线路</strong>
        <span>单次下载 4 MiB · Cloudflare</span>
      </div>
      <p>先在客户端选择节点，再测试浏览器实际使用的线路。无需提交订阅。</p>
      <div class="measure">
        <button type="button" class="go" @click="start">
          {{ running ? '停止测速' : runs.length ? '重新测速' : '开始测速' }}
        </button>
        <div v-if="runs.length" class="readout">
          <b>{{ runs[0].speed }}</b> Mbps　首字节 <b>{{ runs[0].ms }}</b> ms
        </div>
      </div>
      <div class="track"><i :style="{ width: progress + '%' }"></i></div>
      <div role="status">{{ message }}</div>
      <div v-if="runs.length" class="local">
        <div class="bar"><strong>本次浏览记录</strong><button @click="download">导出 CSV</button></div>
        <div v-for="(r, i) in runs" :key="i" class="run">
          <span>{{ r.time }}</span
          ><span>{{ r.speed }} Mbps</span><span>{{ r.ms }} ms</span>
        </div>
      </div>
    </section>
    <details v-if="!preview" id="local-test" ref="localTool">
      <summary>想一次测多个节点？下载本地批量测速工具</summary>
      <p>
        适用于装有 Docker 的电脑。解压后在该目录执行 <code>docker compose up -d --build</code>，打开
        <code>http://127.0.0.1:8787/</code>，在本机页面粘贴 HTTPS 订阅。用完运行
        <code>docker compose down</code>。
      </p>
      <p>
        本地工具从服务商获取配置，经 Mihomo 依次测试最多 30 条节点，每条查询出口 IP 并下载 1
        MiB，另有查询和协议开销。订阅不会提交给 SellVPN。只使用你有权测试的订阅，分享 CSV 前请移除 IP
        和敏感节点名称。
      </p>
      <a href="/sellvpn-local-test.zip" download>下载本地工具与源码（ZIP）</a>
    </details>
    <details>
      <summary>没有订阅链接？用官方客户端测速并提交资料</summary>
      <p>
        先测直连，再在官方客户端逐个切换节点。确认浏览器走所选线路后，每条测 3
        次。记录测试时间、运营商、客户端版本和节点地区，失败也要记入。
      </p>
      <p>
        公开提交前请移除完整 IP、账号、订阅凭据和设备标识。截图请先遮挡敏感信息。GitHub Issue
        公开可见，提交后需经审核才会收录。
      </p>
      <div class="bar">
        <a href="/manual-speedtest.csv" download>下载空白记录表</a
        ><a :href="github + '/issues/new'">在 GitHub 提交脱敏资料</a>
      </div>
    </details>
    <h2>测速日报与截图</h2>
    <p v-if="!selected">
      {{ reportStatus }} <button v-if="reportStatus.startsWith('暂时')" @click="load">重试</button>
    </p>
    <template v-else>
      <div class="bar">
        <select v-model="selected" aria-label="选择日报或快照">
          <option v-for="path in reports" :key="path" :value="path">
            {{
              path
                .replace('daily/', '日报 · ')
                .replace('snapshots/', '快照 · ')
                .replace(/T(\d\d)(\d\d)(\d\d)/, ' $1:$2:$3')
            }}
          </option>
        </select>
        <a :href="reportUrl + 'samples.csv'">查看 CSV</a>
      </div>
      <a :href="reportUrl + 'report.png'"
        ><img :src="reportUrl + 'report.png'" alt="查看该次测速截图原图" loading="lazy"
      /></a>
    </template>
    <a :href="github">查看 Airport Benchmark 数据库</a>
    <h2>历史测速样本</h2>
    <p>2026 年公开测评摘录。地区、测试时段和延迟口径不同，点击机场名称可查看原始环境。空值表示未披露。</p>
    <div class="bar">
      <select v-model="brand" aria-label="按机场筛选">
        <option value="">全部机场（{{ providers.length }} 家）</option>
        <option v-for="item in providers" :key="item">{{ item }}</option>
      </select>
      <span>{{ shown.length }} 条记录　<a href="/benchmark-history.csv" download>下载全部 CSV</a></span>
    </div>
    <div v-for="r in shown" :key="r.id" class="sample">
      <div>
        <a :href="r.source">{{ r.provider }}</a> · {{ r.region }}<small>{{ r.date }} {{ r.time_cst }}</small>
      </div>
      <div>
        {{ r.download ? r.download + ' ' + r.unit : '—'
        }}<small>{{
          r.notes.includes('上限') ? '达到探针上限' : r.unit === 'MB/s' ? '组内平均下载' : '下载速度'
        }}</small>
      </div>
      <div>
        {{ r.latency_ms ? r.latency_ms + ' ms' : '—'
        }}<small>{{ r.latency_type || '延迟' }}{{ r.sent ? ' · 丢包 ' + r.lost + '/' + r.sent : '' }}</small>
      </div>
    </div>
    <p class="note">
      1 MB/s = 8 Mbps。原始记录保留各自单位，日期按北京时间列示。<a :href="github + '/blob/main/METHODS.md'"
        >字段与来源说明</a
      >
    </p>
  </div>
</template>
<style scoped>
.modes {
  display: flex;
  gap: 4px;
  background: var(--sellvpn-c-soft);
  border-radius: 10px;
  padding: 4px;
  margin-bottom: 16px;
  width: min(100%, 380px);
  box-sizing: border-box;
}
.ab .modes button {
  flex: 1;
  padding: 9px 0;
  border-radius: 7px;
  color: var(--sellvpn-c-muted);
  font-size: 15px;
}
.ab .modes button[aria-pressed='true'] {
  background: var(--sellvpn-c-panel);
  color: var(--sellvpn-c-accent);
  box-shadow: 0 1px 4px #1232;
}
.ab button:disabled {
  opacity: 0.55;
  cursor: wait;
}
.ab {
  font-variant-numeric: tabular-nums;
  color: var(--sellvpn-c-ink);
  margin: 24px 0;
}
.test {
  padding: 24px;
  background: var(--sellvpn-c-panel);
  border: 1px solid var(--sellvpn-c-line);
  border-top: 4px solid var(--sellvpn-c-accent);
  border-radius: 12px;
}
.bar,
.measure,
.run {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: space-between;
  flex-wrap: wrap;
}
.measure {
  justify-content: flex-start;
  gap: 24px;
}
.bar span,
.note,
.test [role='status'],
small {
  font-size: 14px;
  color: var(--sellvpn-c-muted);
}
.ab button,
.ab summary {
  color: var(--sellvpn-c-accent);
  font-weight: 600;
  cursor: pointer;
}
.ab .go {
  background: #126560;
  color: white;
  padding: 13px 30px;
  border-radius: 8px;
  font-size: 17px;
}
.ab .go:hover {
  background: #0e504b;
}
.ab :is(button, summary, select):focus-visible {
  outline: 3px solid var(--sellvpn-c-accent);
  outline-offset: 4px;
}
.track {
  height: 5px;
  border-radius: 5px;
  background: var(--sellvpn-c-soft);
  margin: 20px 0 10px;
  overflow: hidden;
}
.track i {
  display: block;
  height: 100%;
  background: var(--sellvpn-c-accent);
  transition: width 0.15s ease-out;
}
.readout b {
  font-size: 24px;
}
.local {
  margin-top: 18px;
}
.ab details {
  scroll-margin-top: 120px;
  padding: 16px 0;
  border-bottom: 1px solid var(--sellvpn-c-line);
}
.ab select {
  border: 1px solid var(--vp-c-border);
  border-radius: 7px;
  background: var(--sellvpn-c-panel);
  color: inherit;
  font-size: 15px;
  padding: 10px;
  max-width: 100%;
  appearance: auto;
}
.ab img {
  width: 100%;
  border-radius: 10px;
  margin: 18px 0;
}
.sample,
.run {
  padding: 15px 0;
  border-bottom: 1px solid var(--sellvpn-c-line);
}
.sample {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 10px;
}
.sample small {
  display: block;
  line-height: 1.55;
  margin-top: 4px;
}
@media (max-width: 600px) {
  .sample {
    grid-template-columns: 1fr 1fr;
  }
  .sample div:first-child {
    grid-column: 1/-1;
  }
  .test {
    padding: 16px;
  }
  .measure {
    gap: 10px;
  }
  .go {
    width: 100%;
  }
  .readout b {
    font-size: 20px;
  }
  .bar {
    gap: 6px;
  }
}
</style>
