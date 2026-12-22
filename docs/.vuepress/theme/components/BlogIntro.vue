<script setup lang="ts">
import DesktopArt from './DesktopArt.vue'
import ProfileLinks from './ProfileLinks.vue'
</script>

<template>
  <header class="journal-intro">
    <div class="journal-name">
      <h1>你好，我是 <span>SellVPN</span></h1>
      <p>我喜欢折腾网络、AI 和各种小工具。<br>这里记着我的使用心得，也有踩过的坑。</p>
      <nav class="journal-social" aria-label="关注博客">
        <a href="https://github.com/wudaogang1/sellvpn.net" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .7a11.5 11.5 0 0 0-3.63 22.42c.57.1.78-.25.78-.55v-2.16c-3.19.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.09 1.77 1.2 1.77 1.2 1.02 1.76 2.69 1.25 3.34.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.44-2.28 1.17-3.09-.11-.28-.5-1.45.11-3.04 0 0 .97-.3 3.16 1.18a11.1 11.1 0 0 1 5.75 0c2.2-1.48 3.16-1.18 3.16-1.18.63 1.59.23 2.76.12 3.04.73.8 1.17 1.83 1.17 3.09 0 4.41-2.69 5.38-5.25 5.67.42.36.78 1.06.78 2.14v3.16c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"/>
          </svg>
          GitHub
        </a>
        <a href="https://t.me/sellvpn000" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.8 3.6 18.5 20c-.25 1.18-1 1.46-2 .88l-5.1-3.78-2.47 2.37c-.28.28-.5.51-1.02.51l.38-5.2 9.46-8.55c.4-.37-.09-.56-.62-.21L5.45 13.37.4 11.79c-1.1-.34-1.13-1.1.23-1.64L20.37 2.5c.91-.33 1.72.2 1.43 1.1Z"/></svg>
          Telegram
        </a>
        <a href="/rss.xml" target="_blank" rel="noopener" type="application/rss+xml">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="5" cy="19" r="2.25" fill="currentColor"/>
            <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
          </svg>
          订阅博客
        </a>
        <ProfileLinks />
        <a href="mailto:wudaogang0@outlook.com">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/></svg>
          wudaogang0@outlook.com
        </a>
      </nav>
    </div>
    <DesktopArt />
  </header>
</template>
