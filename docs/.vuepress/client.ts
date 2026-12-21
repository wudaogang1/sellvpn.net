import { defineClientConfig } from 'vuepress/client'
import { defineAsyncComponent } from 'vue'
import './theme/styles/custom.css'
import './theme/styles/tables.css'
import './theme/styles/home.css'
import './theme/styles/compare-page.css'
import './theme/styles/external-links.css'
import Layout from './theme/layouts/Layout.vue'
import NotFound from './theme/layouts/NotFound.vue'
import TableScroll from './theme/components/TableScroll.vue'
import BrandMark from './theme/components/BrandMark.vue'

export default defineClientConfig({
  enhance({ app }) {
    // postbuild-seo adds these Cloudflare directives after Vue renders the page.
    // When they reach the browser, remove only those comments before hydration.
    if (typeof document !== 'undefined') {
      for (const email of document.querySelectorAll('a[href^="mailto:"]')) {
        const { previousSibling, nextSibling } = email
        if (previousSibling?.nodeType === Node.COMMENT_NODE && previousSibling.nodeValue === 'email_off')
          previousSibling.remove()
        if (nextSibling?.nodeType === Node.COMMENT_NODE && nextSibling.nodeValue === '/email_off')
          nextSibling.remove()
      }
    }
    app.component('TableScroll', TableScroll)
    app.component('BrandMark', BrandMark)
    app.component('AirportStatus', defineAsyncComponent(() => import('./theme/components/AirportStatus.vue')))
    app.component('PlanExplorer', defineAsyncComponent(() => import('./theme/components/PlanExplorer.vue')))
    app.component('EntryDirectory', defineAsyncComponent(() => import('./theme/components/EntryDirectory.vue')))
    app.component('ReviewDirectory', defineAsyncComponent(() => import('./theme/components/ReviewDirectory.vue')))
  },
  layouts: {
    Layout,
    NotFound,
  },
})
