<script setup lang="ts">
import { RouteLink, useRouteLocale } from 'vuepress/client'
import { NotFound as PlumeNotFound, useData } from 'vuepress-theme-plume/client'
import NavLogo from '../components/NavLogo.vue'
import SiteFooter from '../components/SiteFooter.vue'

const { theme } = useData()
const home = useRouteLocale()
</script>

<template>
  <PlumeNotFound>
    <template #nav-bar-title-before>
      <NavLogo />
    </template>
    <template #footer-content>
      <SiteFooter />
    </template>
    <template #not-found>
      <main class="not-found">
        <p class="code">{{ theme.notFound?.code ?? '404' }}</p>
        <h1>{{ theme.notFound?.title ?? '页面未找到' }}</h1>
        <p class="quote">{{ theme.notFound?.quote }}</p>
        <RouteLink :to="home">{{ theme.notFound?.linkText ?? '返回首页' }}</RouteLink>
      </main>
    </template>
  </PlumeNotFound>
</template>

<style scoped>
.not-found { padding: clamp(64px, 10vw, 96px) 24px; text-align: center; }
.code { font-size: 64px; font-weight: 600; line-height: 1; }
.not-found h1 { margin-top: 12px; font-size: 20px; font-weight: 700; }
.quote { max-width: 256px; margin: 24px auto 20px; color: var(--vp-c-text-2); }
.not-found a { display: inline-block; padding: 3px 16px; color: var(--vp-c-brand-1); border: 1px solid; border-radius: 16px; }
</style>
