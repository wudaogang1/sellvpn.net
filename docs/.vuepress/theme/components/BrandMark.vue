<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

const props = defineProps<{ name: string, src?: string }>()
const image = ref<HTMLImageElement>()
const failedSource = ref<string>()
const showImage = computed(() => Boolean(props.src && props.src !== failedSource.value))
const nameKey = computed(() => props.name.normalize('NFKC')
  .replace(/\s*\([^)]*\)\s*$/, '').replace(/机场$/, '').replace(/\s+/g, '').toLowerCase())
const initial = computed(() => Array.from(nameKey.value)[0]?.toUpperCase())
const hue = computed(() => {
  let hash = 0
  for (const character of nameKey.value) hash = (Math.imul(hash, 31) + character.codePointAt(0)!) >>> 0
  return hash % 360
})

onMounted(() => {
  // An SSR image may have already failed before Vue attaches its error handler.
  if (image.value?.complete && !image.value.naturalWidth) failedSource.value = props.src
})
</script>

<template>
  <span class="brand-mark" :style="{ '--brand-hue': hue }" aria-hidden="true"
        :data-initial="showImage ? undefined : initial">
    <img v-if="showImage" ref="image" :key="src" :src="src" alt="" width="36" height="36"
         loading="lazy" decoding="async" @error="failedSource = src">
  </span>
</template>

<style scoped>
.brand-mark {
  display: inline-grid;
  flex: none;
  box-sizing: border-box;
  width: 36px;
  height: 36px;
  overflow: hidden;
  place-items: center;
  border: 1px solid var(--sellvpn-c-line);
  border-radius: 7px;
  background: white;
}
.brand-mark img { display: block; width: 100%; height: 100%; padding: 3px; object-fit: contain; }
.brand-mark[data-initial] {
  color: hsl(var(--brand-hue) 40% 22%);
  background: hsl(var(--brand-hue) 48% 88%);
  font-size: .9rem;
  font-weight: 700;
  line-height: 1;
}
.brand-mark[data-initial]::before { content: attr(data-initial); }
[data-theme="dark"] .brand-mark[data-initial] {
  color: hsl(var(--brand-hue) 48% 90%);
  background: hsl(var(--brand-hue) 28% 23%);
}
@media (max-width: 640px) {
  .brand-mark { width: 28px; height: 28px; }
}
</style>
