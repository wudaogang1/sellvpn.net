<script setup lang="ts">
const xAccount = 'Pinkmanone'
</script>

<template>
  <a
    class="x-profile"
    :href="`https://x.com/${xAccount}`"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="`X（推特）@${xAccount}`"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path fill-rule="evenodd" d="M18.9 2H22l-7.8 8.9L23.4 22h-7.2l-5.6-7.3L4.2 22H1l8.1-9.3L.5 2h7.4l5 6.6L18.9 2Zm-1.1 18h2L6.8 3.9H4.6L17.8 20Z"/>
    </svg>
    @{{ xAccount }}
  </a>
  <a href="https://wa.me/37257046492?s=p" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M3.6 17.1a9.7 9.7 0 1 1 3.6 3.5L2 22z"/>
      <path fill="currentColor" d="M8.4 6.8h.8c.3 0 .4.1.6.5l1 2.4c.1.3 0 .5-.2.7l-.8 1c.8 1.6 1.9 2.6 3.6 3.2l1.1-1.3c.2-.3.5-.3.8-.2l2.2 1.1c.3.1.4.3.4.5 0 1.4-1.2 2.7-2.8 2.7-3.6-.2-8.5-4.6-8.5-8 0-1.3 1-2.6 1.8-2.6Z"/>
    </svg>
    WhatsApp
  </a>
</template>

<style scoped>
a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
</style>
