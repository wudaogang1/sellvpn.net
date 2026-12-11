import { defineClientConfig } from 'vuepress/client'
import { defineAsyncComponent } from 'vue'
import './theme/styles/custom.css'
import './theme/styles/home.css'
import './theme/styles/compare-page.css'
import Layout from './theme/layouts/Layout.vue'
import NotFound from './theme/layouts/NotFound.vue'

export default defineClientConfig({
  enhance({ app }) {
    app.component('AirportStatus', defineAsyncComponent(() => import('./theme/components/AirportStatus.vue')))
    app.component('HomeAirportDirectory', defineAsyncComponent(() => import('./theme/components/HomeAirportDirectory.vue')))
    app.component('PlanExplorer', defineAsyncComponent(() => import('./theme/components/PlanExplorer.vue')))
    app.component('ReviewDirectory', defineAsyncComponent(() => import('./theme/components/ReviewDirectory.vue')))
  },
  layouts: {
    Layout,
    NotFound,
  },
})
