<script setup lang="ts">
import { onMounted, ref } from 'vue'

const formats = [
  { name: 'Clash', clients: 'Clash Verge Rev、Mihomo', file: 'clash.yaml' },
  { name: 'V2Ray', clients: 'v2rayN、v2rayNG', file: 'v2ray.txt' },
]
const origin = ref('https://sellvpn.net')
const status = ref('正在读取订阅信息…')
const feedback = ref('')
const ready = ref(false)
const checkNote = ref('')
const autoSelect = ref(false)
const carriers = new Set(['中国联通', '中国电信', '中国移动', '中国广电'])

onMounted(async () => {
  origin.value = window.location.origin
  try {
    const response = await fetch('/sub/status.json', { cache: 'no-store' })
    if (!response.ok) throw Error()
    const data = await response.json()
    const { updatedAt, count, removed, method, carrier, checkOrigin } = data
    const time = Date.parse(updatedAt)
    if (!Number.isInteger(removed) || removed < 0 || !Number.isInteger(count) || count < 1 || !Number.isFinite(time)) throw Error()
    const date = new Date(time).toLocaleString('zh-CN', {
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
      checkNote.value = '这个数字只代表初筛结果。你当前网络能用哪些节点，以客户端实测为准。'
    } else if (method === undefined) {
      label = 'TCP 通过'
      checkNote.value = '这批节点只检测了 TCP 端口，尚未验证代理能否正常访问网页。'
    } else {
      checkNote.value = '无法识别本批节点的检测方式，请在自己的网络上验证。'
    }
    autoSelect.value = data.autoSelect === true && (method === 'mihomo-https' || method === 'mihomo-cn-https')
    status.value = `${label} ${count} 个 · 剔除 ${removed} 个 · 最近更新 ${date}（北京时间）${stale ? ' · 已超过 24 小时，请留意节点失效' : ''}`
    ready.value = true
  } catch {
    status.value = '无法读取订阅信息，请稍后刷新页面重试。'
  }
})

async function copy(name: string, file: string, event: MouseEvent) {
  const input = (event.currentTarget as HTMLElement).parentElement?.querySelector('input')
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
    <aside class="warning" aria-label="风险提示">
      <strong>风险提示</strong>
      免费节点由第三方运营，可能记录访问活动或随时失效。请勿通过这些节点登录重要账号、付款或传输敏感信息。遇到证书警告，请立即断开，切勿跳过验证。
      <span v-if="autoSelect">Clash 的「自动优选」只检测连通性和延迟，无法判断节点是否可信。使用该分组时，客户端每 6 小时复测一次，会消耗流量。</span>
    </aside>
    <p v-if="autoSelect">Clash 的 SellVPN 分组默认使用「自动优选」，你也可以手动选节点。V2Ray 提供相同的节点列表，不含自动优选。</p>
    <p v-else>两种格式包含相同节点，按客户端复制一条地址即可。</p>
    <div v-for="item in formats" :key="item.file" class="format">
      <label :for="item.file"><strong>{{ item.name }}</strong> {{ item.clients }}</label>
      <div class="address">
        <input :id="item.file" readonly :value="origin + '/sub/' + item.file" @focus="($event.target as HTMLInputElement).select()">
        <button type="button" :disabled="!ready" :aria-label="'复制 ' + item.name + ' 地址'" @click="copy(item.name, item.file, $event)">复制地址</button>
      </div>
    </div>
    <div class="feedback" role="status">{{ feedback }}</div>
  </section>
</template>

<style scoped>
.free-sub { margin-block: 1rem; }
.free-sub p:first-child { font-weight: 600; margin-bottom: .25rem; font-variant-numeric: tabular-nums; }
.warning { border-left: 3px solid #bb7a1b; padding: .8rem 1rem; background: var(--vp-c-bg-soft); line-height: 1.75; }
.warning strong { display: block; }
.warning span { display: block; margin-top: .5rem; }
.free-sub .schedule { margin-top: 0; }
.schedule, label { color: var(--vp-c-text-2); font-size: .9rem; }
.format { margin-top: 1.25rem; }
strong { color: var(--vp-c-text-1); margin-right: .5rem; font-size: 1.05rem; }
.address { display: flex; gap: .6rem; margin-top: .45rem; }
input, button { border-radius: 8px; padding: .65rem .85rem; min-height: 44px; }
input { flex: 1; min-width: 0; font: .9rem var(--vp-font-family-mono); background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); }
button { color: white; font-weight: 600; background: #136557; }
button:hover { background: #0e5045; }
button:disabled { opacity: .6; cursor: wait; }
:is(input,button):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.feedback { margin-top: .5rem; min-height: 1.5rem; color: var(--vp-c-brand-1); }
@media (max-width: 540px) {
  .address { flex-direction: column; }
  input { font-size: .8rem; padding-inline: .5rem; width: 100%; }
}
</style>
