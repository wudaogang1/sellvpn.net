import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vuepress/core'
import { airportReviewBrands } from './theme/airportReviewBrands'
import type { Subscription } from './subscriptionGroups'
import { airportCatalogFile } from '../../scripts/airport-catalog.mjs'

// Build the two filters from the same headings and regional index that readers see.
const groups = ['supported', 'conditional', 'limited', 'unknown'] as const

export function indexSubscriptions(guide: string, catalog: { id: string; reviewPath: string }[]) {
  const idByAnchor = new Map(catalog.map(({ id, reviewPath }) => [
    airportReviewBrands[reviewPath]?.anchor ?? 'provider-' + id, id,
  ]))
  const records: Record<string, Subscription> = {}
  let group: Subscription['group'] | undefined
  let inRegions = false
  for (const line of guide.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      const section = line.match(/\{#subscription-group-(\d+)\}/)
      group = section ? groups[Number(section[1]) - 1] : undefined
      inRegions = line.endsWith('{#by-region}')
      continue
    }
    const anchor = line.match(/^### .+\{#(provider-[\w-]+)\}$/)?.[1]
    if (anchor) {
      const id = idByAnchor.get(anchor) ?? anchor.slice('provider-'.length)
      if (!group || records[id]) throw new Error('检查订阅资料中的分组及重复条目 ' + anchor)
      records[id] = { group, anchor, regions: [] }
    }
    const region = inRegions && line.match(/^- \*\*([^*]+)\*\*/)?.[1]
    if (!region) continue
    for (const [, ref] of line.matchAll(/\]\(#(provider-[\w-]+)\)/g)) {
      const record = records[idByAnchor.get(ref) ?? ref.slice('provider-'.length)]
      if (!record) throw new Error('节点地区指向不存在的订阅资料 ' + ref)
      if (!record.regions.includes(region)) record.regions.push(region)
    }
  }
  return records
}

export const subscriptionIndex: Plugin = app => ({
  name: 'sellvpn-subscription-index',
  async extendsPage(page) {
    if (page.path !== '/airports/' && !page.frontmatter.planExplorer) return
    const source = app.dir.source('机场推荐/机场订阅客户端与地区.md')
    const [guide, catalog] = await Promise.all([source, airportCatalogFile].map(f => readFile(f, 'utf8')))
    page.data.subscriptions = indexSubscriptions(guide, JSON.parse(catalog))
    page.deps.push(source, airportCatalogFile)
  },
})
