<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import { useData } from 'vuepress-theme-plume/client'
import ProfileLinks from './ProfileLinks.vue'

const { theme } = useData()
</script>

<template>
  <div id="site-footer" class="sellvpn-footer-inner">
    <div class="footer-author">
      <p v-if="theme.footer">{{ theme.footer.message }}</p>
      <ProfileLinks />
    </div>
    <nav aria-label="关于本站">
      <RouteLink to="/about/">关于本站</RouteLink>
      <RouteLink to="/review-methodology/">测评方法</RouteLink>
      <RouteLink to="/editorial-policy/">编辑政策</RouteLink>
      <RouteLink to="/affiliate-disclosure/">联盟披露</RouteLink>
      <RouteLink to="/privacy/">隐私说明</RouteLink>
      <RouteLink to="/article/w4q5524n/">联系与纠错</RouteLink>
    </nav>
  </div>
</template>

<style scoped>
.footer-author {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0 18px;
}
@media (max-width: 380px) {
  .footer-author { column-gap: 10px; }
}
</style>
