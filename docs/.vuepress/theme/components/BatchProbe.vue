<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { regionName } from "../regionName";
type Row = {
  index: number;
  label: string;
  type: string;
  state: "等待" | "检测中" | "未完成" | "成功" | "失败";
  connected?: boolean;
  ip?: string;
  region?: string;
  ms?: number;
  mbps?: number;
};
const emit = defineEmits<{ busy: [value: boolean] }>();
const rows = ref<Row[]>([]);
const hideIPs = ref(false);
const link = ref(""),
  status = ref(""),
  busy = ref(false),
  count = ref(0);
const finished = computed(
  () => rows.value.filter((r) => r.connected !== undefined).length,
);
const connected = computed(() => rows.value.filter((r) => r.connected).length);
const success = computed(
  () => rows.value.filter((r) => r.state === "成功").length,
);
const display = computed(() =>
  busy.value
    ? rows.value
    : [...rows.value].sort((a, b) => (b.mbps ?? -1) - (a.mbps ?? -1)),
);
function connection(row: Row) {
  if (row.connected === undefined) return row.state;
  return row.connected ? "已连接" : "连接失败";
}
function exitAddress(row: Row) {
  if (!row.ip) return row.connected ? "未获取" : "—";
  return hideIPs.value ? "••••••••" : row.ip;
}
let controller: AbortController | undefined;
onBeforeUnmount(() => controller?.abort());
function reset() {
  rows.value = [];
  count.value = 0;
  status.value = "";
  link.value = "";
}
async function start() {
  if (busy.value) {
    controller?.abort();
    return;
  }
  try {
    const url = new URL(link.value.trim());
    if (url.protocol !== "https:" || url.port || url.username || url.password)
      throw Error();
  } catch {
    status.value = "请粘贴有效的 HTTPS 订阅链接，使用默认端口 443。";
    return;
  }
  const body = JSON.stringify({ link: link.value.trim() });
  reset();
  const c = (controller = new AbortController());
  busy.value = true;
  emit("busy", true);
  status.value = "正在获取并解析订阅…";
  try {
    const res = await fetch("/speedtest/test", {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json", "X-Speed-Test": "1" },
      signal: c.signal,
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });
    if (res.status === 429) {
      status.value = "已有任务运行或操作频繁，请稍后再试。";
      return;
    }
    if (!res.ok || !res.body) throw Error();
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let pending = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw Error();
      const lines = (pending + value).split("\n");
      pending = lines.pop()!;
      for (const line of lines) {
        if (!line) continue;
        const msg = JSON.parse(line);
        if (msg.error) {
          status.value = msg.error;
          return;
        }
        if (msg.rows) {
          rows.value = msg.rows.map(({ label, type }: Row, index: number) => ({
            label,
            type,
            index,
            state: "等待",
          }));
          count.value = msg.count;
        } else if (msg.done) {
          status.value = success.value
            ? "测速完成，已按下载速度排序。"
            : connected.value
              ? "有节点可连接，但均未完成下载测速。"
              : "所有节点连接失败，请检查订阅和网络。";
          return;
        } else if (msg.running) {
          rows.value[msg.i].state = "检测中";
          status.value = "正在测试第 " + (msg.i + 1) + " 个节点…";
        } else
          Object.assign(rows.value[msg.i], {
            state: msg.failed ? "失败" : "成功",
            connected: msg.connected,
            ip: msg.ip,
            region: msg.ip ? regionName(msg.country) : undefined,
            ms: msg.ms,
            mbps: msg.mbps,
          });
      }
    }
  } catch {
    status.value = c.signal.aborted
      ? "已停止测速。"
      : "与本机测速服务的连接中断，请重试。";
  } finally {
    for (const r of rows.value)
      if (r.connected === undefined) r.state = "未完成";
    busy.value = false;
    emit("busy", false);
    controller = undefined;
  }
}
function csv() {
  const data = [
    "节点名称,协议,出口IP,归属地,连接状态,首字节(ms),下载(Mbps),测速状态",
    ...display.value.map((r) =>
      [
        r.label,
        r.type,
        hideIPs.value ? "" : r.ip,
        r.region,
        connection(r),
        r.ms,
        r.mbps,
        r.state,
      ]
        .map(
          (v) =>
            '"' +
            String(v ?? "")
              .replace(/^[\s\uFEFF]*[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    ),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + data.join("\r\n")], { type: "text/csv" }),
  );
  a.download = "sellvpn-nodes.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
</script>
<template>
  <section class="panel">
    <div class="line">
      <label for="sub">机场订阅链接</label
      ><small class="source">本机预览 · Mac</small>
    </div>
    <p>
      粘贴 Clash 或 Base64 订阅，依次检测前 30 个支持的节点。每个节点先查询出口
      IP，再从 Cloudflare 下载 1 MiB。测速文件合计最多 30
      MiB，另有查询和协议开销。
    </p>
    <form @submit.prevent="start" autocomplete="off">
      <input
        id="sub"
        type="password"
        v-model="link"
        :disabled="busy"
        maxlength="4096"
        placeholder="粘贴 https:// 开头的订阅链接"
        autocomplete="off"
        spellcheck="false"
      />
      <button class="primary" type="submit">
        {{ busy ? "停止测速" : "开始批量测速" }}
      </button>
    </form>
    <small
      >仅在点击开始后提交给这台
      Mac，由本机向服务商获取订阅。链接随即清空，结果仅保留在本页。</small
    >
    <div v-if="rows.length" class="results">
      <div class="line summary">
        <strong>已测 {{ finished }} / {{ rows.length }}</strong>
        <small>已连接 {{ connected }} · 下载成功 {{ success }}</small>
      </div>
      <progress
        aria-label="节点测速进度"
        :max="rows.length"
        :value="finished"
      ></progress>
      <small v-if="count > rows.length"
        >共识别 {{ count }} 个节点，仅测试前 {{ rows.length }} 个。</small
      >
    </div>
    <div v-if="status" role="status">{{ status }}</div>
    <template v-if="rows.length">
      <div class="line toolbar">
        <strong>节点明细</strong>
        <button type="button" @click="hideIPs = !hideIPs">
          {{ hideIPs ? "显示出口 IP" : "隐藏出口 IP" }}
        </button>
      </div>
      <div role="table" aria-label="节点测速结果">
        <div class="grid head" role="row">
          <span role="columnheader">节点</span>
          <span role="columnheader">出口 IP / 归属地</span>
          <span role="columnheader">连接状态</span>
          <span role="columnheader" class="metric">首字节</span>
          <span role="columnheader" class="metric">下载速度</span>
        </div>
        <div
          v-for="row in display"
          :key="row.index"
          class="grid node"
          role="row"
        >
          <div class="name" role="rowheader">
            <strong>{{ row.label }}</strong
            ><small>{{ row.type }}</small>
          </div>
          <div class="exit" role="cell">
            <span class="mobile">出口 IP</span>
            <span class="address"
              ><template
                v-for="(part, i) of exitAddress(row).split(':')"
                :key="i"
                ><template v-if="i">:<wbr /></template>{{ part }}</template
              ></span
            >
            <small v-if="row.region">{{ row.region }}</small>
          </div>
          <span
            role="cell"
            class="connection"
            :class="{ ok: row.connected, fail: row.connected === false }"
          >
            {{ connection(row) }}
          </span>
          <span role="cell" class="metric ttfb">
            <span class="mobile">首字节</span>
            {{ row.ms ?? "—" }}<small v-if="row.ms != null"> ms</small>
          </span>
          <span role="cell" class="metric speed">
            <span v-if="row.state !== '失败' || !row.connected" class="mobile"
              >下载</span
            >
            <template v-if="row.mbps != null"
              ><b>{{ row.mbps }}</b
              ><small> Mbps</small></template
            >
            <span v-else-if="row.state === '失败' && row.connected" class="fail"
              >下载失败</span
            >
            <template v-else>—</template>
          </span>
        </div>
      </div>
      <small class="note"
        >归属地以 Cloudflare
        识别的国家或地区为准。出口查询或下载任一成功即标为已连接。部分节点会轮换
        IP，两次请求的出口可能不同。</small
      >
      <div class="line actions" v-if="!busy">
        <button @click="csv">
          导出 CSV（{{ hideIPs ? "不含出口 IP" : "含出口 IP" }}）</button
        ><button @click="reset">清空结果</button>
      </div>
      <small v-if="!busy">导出文件包含节点名称，分享前请检查。</small>
    </template>
  </section>
</template>
<style scoped>
.panel {
  container-type: inline-size;
  background: var(--sellvpn-c-panel);
  padding: 24px;
  border: 1px solid var(--sellvpn-c-line);
  border-top: 4px solid var(--sellvpn-c-accent);
  border-radius: 12px;
}
.line,
form {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
label {
  font-weight: 650;
  font-size: 18px;
}
small,
.head {
  display: block;
  color: var(--sellvpn-c-muted);
  font-size: 14px;
  line-height: 1.6;
}
.source,
b,
[role="status"] {
  color: var(--sellvpn-c-accent);
}
form {
  margin: 18px 0 12px;
}
input {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  padding: 0 14px;
  height: 48px;
  font-size: 16px;
  color: inherit;
  background: var(--sellvpn-c-soft);
}
input:focus {
  outline: 2px solid var(--sellvpn-c-accent);
}
.panel button {
  cursor: pointer;
  font-weight: 600;
  color: var(--sellvpn-c-accent);
}
.panel .primary {
  background: #126560;
  color: white;
  padding: 0 22px;
  height: 48px;
  border-radius: 8px;
  font-size: 16px;
}
.panel .primary:hover {
  background: #0e504b;
}
.results,
.actions,
[role="status"] {
  margin-top: 18px;
}
progress {
  width: 100%;
  height: 8px;
  accent-color: #126560;
}
.summary,
.actions {
  flex-wrap: wrap;
}
.toolbar {
  margin: 22px 0 10px;
}
.toolbar button,
.actions button {
  font-size: 14px;
  min-height: 34px;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(150px, 29%) 78px 76px 98px;
  gap: 10px;
  align-items: center;
  overflow-wrap: anywhere;
  line-height: 1.55;
  padding: 14px 0;
  border-bottom: 1px solid var(--sellvpn-c-line);
}
.head {
  padding: 9px 0;
  border-top: 1px solid var(--sellvpn-c-line);
}
.node {
  font-size: 15px;
}
.grid small {
  font-size: 13px;
}
.connection {
  font-size: 14px;
  color: var(--sellvpn-c-muted);
}
.connection::before {
  content: "";
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  margin-right: 6px;
  vertical-align: 2px;
}
.ok {
  color: var(--sellvpn-c-accent);
}
.fail {
  color: #ad3832;
}
[data-theme="dark"] .fail {
  color: #ffaaa4;
}
.metric {
  text-align: right;
}
.metric small {
  display: inline;
  font-size: 12px;
}
.mobile {
  display: none;
}
.note {
  margin-top: 12px;
}
@container (max-width: 570px) {
  .head {
    display: none;
  }
  .node {
    grid-template-columns: 45% 1fr 78px;
    grid-template-areas: "name name state" "exit exit exit" "ttfb speed speed";
    gap: 7px 4px;
    font-size: 14px;
  }
  .name {
    grid-area: name;
  }
  .name small {
    display: inline;
    margin-left: 6px;
  }
  .connection {
    grid-area: state;
    text-align: right;
  }
  .exit {
    grid-area: exit;
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
    align-items: baseline;
  }
  .exit small {
    margin-left: auto;
  }
  .ttfb {
    grid-area: ttfb;
    text-align: left;
  }
  .speed {
    grid-area: speed;
  }
  .mobile {
    display: inline;
    color: var(--sellvpn-c-muted);
    font-size: 13px;
    margin-right: 4px;
  }
}
@media (max-width: 600px) {
  .panel {
    padding: 16px;
  }
  form {
    align-items: stretch;
    flex-direction: column;
  }
  input {
    flex: none;
  }
  .grid,
  .actions,
  small {
    font-size: 13px;
  }
}
</style>
