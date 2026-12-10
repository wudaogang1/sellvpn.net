import { defineClientConfig } from 'vuepress/client'
import { defineAsyncComponent } from 'vue'
import './theme/styles/custom.css'
import './theme/styles/home.css'
import './theme/styles/compare-page.css'
import Layout from './theme/layouts/Layout.vue'

export default defineClientConfig({
  enhance({ app }) {
    app.component('HomeAirportDirectory', defineAsyncComponent(() => import('./theme/components/HomeAirportDirectory.vue')))
    app.component('PlanExplorer', defineAsyncComponent(() => import('./theme/components/PlanExplorer.vue')))
    app.component('ReviewDirectory', defineAsyncComponent(() => import('./theme/components/ReviewDirectory.vue')))
  },
  layouts: {
    Layout,
  },
})
