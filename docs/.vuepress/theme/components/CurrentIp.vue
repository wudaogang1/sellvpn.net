<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue";
import { regionName } from "../regionName";
const address = ref(""),
  region = ref(""),
  state = ref("检测中"),
  hidden = ref(false);
let active: AbortController | undefined;
async function refresh() {
  active?.abort();
  const c = (active = new AbortController());
  address.value = region.value = "";
  if (!navigator.onLine) {
    state.value = "离线";
    return;
  }
  state.value = "检测中";
  const timer = setTimeout(() => c.abort(), 9000);
  try {
    const res = await fetch("https://speed.cloudflare.com/cdn-cgi/trace", {
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: c.signal,
      redirect: "error",
    });
    if (!res.ok) throw Error();
    const data = await res.text();
    if (c !== active) return;
    const ip = data.match(/^ip=([a-f0-9:.]+)$/im)?.[1];
    const country = data.match(/^loc=([A-Z]{2})$/m)?.[1];
    if (!ip) throw Error();
    address.value = ip;
    state.value = "已连接";
    region.value = regionName(country);
  } catch {
    if (c === active) state.value = navigator.onLine ? "检测失败" : "离线";
  } finally {
    clearTimeout(timer);
  }
}
onMounted(() => {
  refresh();
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
});
onBeforeUnmount(() => {
  active?.abort();
  window.removeEventListener("online", refresh);
  window.removeEventListener("offline", refresh);
});
defineExpose({ refresh });
</script>
<template>
  <section class="ip" aria-label="当前网络">
    <div class="line">
      <strong>当前公网 IP</strong>
      <span role="status" :class="{ online: address }">{{ state }}</span>
      <button type="button" @click="refresh">重新检测</button>
    </div>
    <div v-if="address" class="line">
      <b>{{ hidden ? "••••••••" : address }}</b>
      <span>{{ region }} · {{ address.includes(":") ? "IPv6" : "IPv4" }}</span>
      <button type="button" @click="hidden = !hidden">
        {{ hidden ? "显示 IP" : "隐藏 IP" }}
      </button>
    </div>
    <small
      >仅显示浏览器访问 Cloudflare
      时的出口和连接状态。批量测速的节点出口可能不同。</small
    >
  </section>
</template>
<style scoped>
.ip {
  padding: 16px 20px;
  background: var(--sellvpn-c-soft);
  border-radius: 10px;
  margin-bottom: 18px;
}
.line {
  display: flex;
  align-items: center;
  gap: 6px 12px;
  flex-wrap: wrap;
  font-size: 14px;
  margin-bottom: 6px;
}
strong {
  font-size: 16px;
}
b {
  font-size: 19px;
  overflow-wrap: anywhere;
}
button {
  margin-left: auto;
}
small {
  display: block;
  color: var(--sellvpn-c-muted);
  line-height: 1.5;
}
[role="status"]::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  background: currentColor;
  border-radius: 50%;
  margin-right: 6px;
}
.online {
  color: var(--sellvpn-c-accent);
}
@media (max-width: 600px) {
  .ip {
    padding: 14px;
  }
  .line {
    gap: 4px 8px;
  }
  b {
    font-size: 16px;
  }
}
</style>
