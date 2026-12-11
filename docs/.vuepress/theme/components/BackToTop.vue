<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import PlumeBackToTop from 'vuepress-theme-plume/components/VPBackToTop.vue'

const enabled = ref(true)

function updateThreshold() {
  // Plume otherwise shows the progress button during any scroll, including the first screen.
  enabled.value = window.innerWidth > 768 || window.scrollY > window.innerHeight
}

onMounted(() => {
  updateThreshold()
  window.addEventListener('scroll', updateThreshold, { passive: true })
  window.addEventListener('resize', updateThreshold)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateThreshold)
  window.removeEventListener('resize', updateThreshold)
})
</script>

<template>
  <PlumeBackToTop v-if="enabled" />
</template>
