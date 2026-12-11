<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

defineProps<{ label: string, cards?: boolean }>()

const viewport = ref<HTMLElement>()
const overflow = ref<boolean>()
let observer: ResizeObserver | undefined

onMounted(() => {
  const element = viewport.value!
  const measure = () => { overflow.value = element.scrollWidth > element.clientWidth + 1 }
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(element)
  const table = element.querySelector('table')
  if (table) observer.observe(table)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div class="table-frame">
    <div ref="viewport" class="table-scroll" :class="{ 'table-scroll--cards': cards }"
         :role="overflow === false ? undefined : 'region'"
         :aria-label="overflow === false ? undefined : label"
         :tabindex="overflow === false ? undefined : 0">
      <slot />
    </div>
    <p v-if="overflow" class="table-scroll-hint">左右滑动或使用方向键查看其余列 <span aria-hidden="true">↔</span></p>
  </div>
</template>
