<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'

const emit = defineEmits<{ loaded: [updated: { iso: string, label: string }] }>()
const formats = reactive([
  { name: 'Clash', clients: 'Clash Verge Rev、Mihomo', file: '' },
  { name: 'V2Ray', clients: 'v2rayN、v2rayNG', file: 'v2ray.txt' },
])
const origin = ref('https://sellvpn.net')
const status = ref('正在读取订阅信息…')
const feedback = ref('')
const ready = ref(false)
const checkNote = ref('')
const autoSelect = ref(false)
const carriers = new Set(['中国联通', '中国电信', '中国移动', '中国广电'])

// The address changes at Beijing midnight even if the last successful batch is older.
let midnightTimer: number
function updateClashAddress() {
  const beijing = Date.now() + 8 * 3_600_000
  const day = new Date(beijing).toISOString().slice(0, 10)
  formats[0].file = `sellvpn.net-${day}.yaml`
  window.clearTimeout(midnightTimer)
  midnightTimer = window.setTimeout(updateClashAddress, 86_400_000 - beijing % 86_400_000)
}

onUnmounted(() => {
  window.clearTimeout(midnightTimer)
  document.removeEventListener('visibilitychange', updateClashAddress)
})

onMounted(async () => {
  origin.value = window.location.origin
  updateClashAddress()
  document.addEventListener('visibilitychange', updateClashAddress)
  try {
    const response = await fetch('/sub/status.json', { cache: 'no-store' })
    if (!response.ok) throw Error()
    const data = await response.json()
    const { updatedAt, count, removed, method, carrier, checkOrigin } = data
    const time = Date.parse(updatedAt)
    if (!Number.isInteger(removed) || removed < 0 || !Number.isInteger(count) || count < 1 || !Number.isFinite(time)) throw Error()
    const timestamp = new Date(time)
    const date = timestamp.toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'short',
    })
    const stale = Date.now() - time > 24 * 3600000
    let label = '收录'
    if (method === 'mihomo-cn-https') {
      const network = carriers.has(carrier) ? `中国大陆（${carrier}）` : '中国大陆'
      label = '国内直连实测通过'
      checkNote.value = `Clash 内核从${network}直连各节点，再通过节点访问本站。节点按响应时间从短到长排序。结果仅代表检测当时的这条线路。`
    } else if (method === 'mihomo-https') {
      label = checkOrigin === 'github' ? 'GitHub 初筛通过' : 'Clash 实测通过'
    } else if (method === undefined) {
      label = 'TCP 通过'
      checkNote.value = '这批节点只检测了 TCP 端口，尚未验证代理能否正常访问网页。'
    } else {
      checkNote.value = '无法识别本批节点的检测方式。'
    }
    autoSelect.value = data.autoSelect === true && (method === 'mihomo-https' || method === 'mihomo-cn-https')
    status.value = `${label} ${count} 个 · 剔除 ${removed} 个 · 最近更新 ${date}（北京时间）${stale ? ' · 已超过 24 小时，请留意节点失效' : ''}`
    ready.value = true
    emit('loaded', { iso: timestamp.toISOString(), label: date })
  } catch {
    status.value = '无法读取订阅信息，请稍后刷新页面重试。'
  }
})

async function copy(name: string, file: string, event: MouseEvent) {
  const input = (event.currentTarget as HTMLElement).parentElement?.querySelector('textarea')
  try {
    await navigator.clipboard.writeText(`${origin.value}/sub/${file}`)
    feedback.value = `已复制 ${name} 订阅地址`
  } catch {
    input?.select()
    feedback.value = '请手动复制选中的地址'
  }
}
</script>

<template>
  <section class="free-sub" aria-label="免费订阅地址">
    <p role="status">{{ status }}</p>
    <p v-if="checkNote">{{ checkNote }}</p>
    <p class="schedule">计划每天北京时间 08:23 和 20:23 更新，实际时间以最近一次成功生成为准。</p>
    <aside class="notice network-tip" aria-label="使用前请先测试">
      <strong class="notice-title">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M2 8a16 16 0 0 1 20 0M5.5 12a11 11 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/>
          <circle cx="12" cy="20" r="1.5" fill="currentColor" stroke="none"/>
        </svg>
        使用前请先测试
      </strong>
      <p>受所在地区和运营商线路影响，部分节点即使通过初筛，也可能<strong>连接超时</strong>。导入订阅后，<strong>请先在当前网络下用客户端测试</strong>，再选择能正常连接的节点使用。</p>
    </aside>
    <aside class="notice warning" aria-label="风险提示">
      <strong class="notice-title">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M10.3 4a2 2 0 0 1 3.4 0l8.1 14a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3Z M12 9v4.5M12 17v.1"/>
        </svg>
        风险提示
      </strong>
      <p>免费节点由第三方运营，可能记录访问活动或随时失效。<strong>请勿通过这些节点登录重要账号、付款或传输敏感信息。</strong></p>
      <p>遇到证书警告，<strong>请立即断开，切勿跳过验证。</strong></p>
      <p v-if="autoSelect">Clash 的「自动优选」只检测连通性和延迟，无法判断节点是否可信。使用该分组时，客户端每 6 小时复测一次，会消耗流量。</p>
    </aside>
    <p v-if="autoSelect">Clash 的 SellVPN 分组默认使用「自动优选」，你也可以手动选节点。V2Ray 提供相同的节点列表，不含自动优选。</p>
    <p v-else>两种格式包含相同节点，按客户端复制一条地址即可。</p>
    <div v-for="item in formats" :key="item.name" class="format">
      <label :for="'sub-' + item.name"><strong>{{ item.name }}</strong> {{ item.clients }}</label>
      <div class="address">
        <textarea :id="'sub-' + item.name" rows="1" readonly spellcheck="false"
          :value="item.file ? origin + '/sub/' + item.file : ''"
          @focus="($event.target as HTMLTextAreaElement).select()"></textarea>
        <button type="button" :disabled="!ready" :aria-label="'复制 ' + item.name + ' 地址'" @click="copy(item.name, item.file, $event)">复制地址</button>
      </div>
    </div>
    <div class="feedback" role="status">{{ feedback }}</div>
  </section>
</template>

<style scoped>
.free-sub { margin-block: 1rem; }
.free-sub > p:first-child { font-weight: 600; margin-bottom: .25rem; font-variant-numeric: tabular-nums; }
.network-tip { --accent: var(--vp-c-warning-1); background: var(--vp-c-warning-soft); }
.warning { --accent: var(--vp-c-danger-1); background: var(--vp-c-danger-soft); }
.notice {
  margin-block: .875rem;
  padding: .875rem 1rem;
  border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent);
  border-radius: 8px;
}
.notice strong {
  color: color-mix(in srgb, var(--accent) 82%, var(--vp-c-text-1));
  font-weight: 700;
}
.notice-title { display: flex; align-items: center; gap: .5rem; font-size: 1.125rem; line-height: 1.4; }
.notice-title svg { width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.notice p { margin: .375rem 0 0; line-height: 1.65; text-wrap: pretty; }
.notice p strong { display: inline-block; }
.free-sub .schedule { margin-top: 0; }
.schedule, label { color: var(--vp-c-text-2); font-size: .9rem; }
.format { margin-top: 1.25rem; }
label strong { color: var(--vp-c-text-1); margin-right: .5rem; font-size: 1.05rem; }
.address { display: flex; gap: .6rem; margin-top: .45rem; }
textarea, button { border-radius: 8px; padding: .65rem .85rem; min-height: 44px; }
textarea { flex: 1; min-width: 0; resize: none; field-sizing: content; font: .9rem/1.5 var(--vp-font-family-mono); background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); }
button { color: white; font-weight: 600; background: #136557; }
button:hover { background: #0e5045; }
button:disabled { opacity: .6; cursor: wait; }
:is(textarea,button):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.feedback { margin-top: .5rem; min-height: 1.5rem; color: var(--vp-c-brand-1); }
@media (max-width: 640px) {
  .address { flex-direction: column; }
  textarea { flex: none; font-size: .8rem; padding-inline: .5rem; width: 100%; }
}
@supports not (field-sizing: content) {
  @media (max-width: 480px) {
    #sub-Clash { min-height: calc(3em + 1.3rem + 2px); }
  }
  @media (max-width: 350px) {
    #sub-V2Ray { min-height: calc(3em + 1.3rem + 2px); }
  }
}
</style>
