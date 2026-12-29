import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vuepress/core'
import { indexSubscriptions } from './subscriptionIndex'
import { clientEvidence } from './clientEvidence'
import { airportReviewBrands } from './theme/airportReviewBrands'
import { airportCatalogFile } from '../../scripts/airport-catalog.mjs'

export interface HomeAirport {
  id: string
  name: string
  aliases?: string[]
  logo?: string
  inviteUrl?: string
  reviewUrl?: string
  subscriptionUrl?: string
  group?: string
}

const homepagePriority = [
  'provider-wangji-kuaiche',
  'provider-flybit',
  'provider-xxyun',
  'provider-cocoduck',
  'provider-99ba',
  'provider-xiaoming',
]

// Keep one default order for the directory and the full comparison article.
const bothInGuidesOrHistory = new Set([
  'miaomiaoyun', 'yihao-one', 'jinyun', 'pandacloud', 'baoyun', 'xinghuayun', 'andy', 'ssone',
])

function clientPriority(id: string, group?: string) {
  if (id === 'wangjikuai') return -2
  if (id === 'xxyun') return -1
  if (group !== 'supported') return 3
  const apps = clientEvidence[id]
  if (bothInGuidesOrHistory.has(id)) return 1
  return apps?.clash && apps.shadowrocket ? 0 : 2
}

// These subscription-only providers have no review in the monitoring catalog.
const subscriptionOnlyInvites: Record<string, string> = {
  'provider-lingmao': 'https://wudaogang0.civetaff.com/#/?code=NE4tKXXZ',
  'provider-yinxingren': 'https://varnexa.invisibleaff.com/#/?code=MA6zCM0Y',
}

function nameKey(name: string) {
  return name.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

interface CatalogAirport {
  id: string
  name: string
  entryUrl: string
  reviewPath: string
}

export function collectAirports(catalog: CatalogAirport[], reviews: string, subscriptions: string): HomeAirport[] {
  const airports: HomeAirport[] = []
  const byName = new Map<string, HomeAirport>()
  const byAnchor = new Map<string, HomeAirport>()
  const groups = new Map<string, string>()
  for (const [, section] of reviews.matchAll(/<section\b[^>]*\bdata-review-group\b[^>]*>([\s\S]*?)<\/section>/g)) {
    const group = section.match(/^##\s+(.+?)(?:\s+\{#[^}]+\})?\s*$/m)?.[1]
    if (group) {
      for (const [, id] of section.matchAll(/^\| @review\(([\w-]+)\) \|/gm)) groups.set(id, group)
    }
  }
  for (const { id, name, entryUrl, reviewPath } of catalog) {
    const brand = airportReviewBrands[reviewPath]
    const airport: HomeAirport = {
      id, name, reviewUrl: reviewPath, inviteUrl: entryUrl,
      group: groups.get(id) || '机场测评', logo: brand?.src,
    }
    airports.push(airport)
    // Directory names may include a second name in parentheses.
    const names = new Set([name, ...name.split(/[（）()]/), brand?.name].filter((value): value is string => Boolean(value)))
    for (const alias of names) byName.set(nameKey(alias), airport)
    if (brand?.anchor) byAnchor.set(brand.anchor, airport)
  }

  const permalink = subscriptions.match(/^permalink:[ \t]*(\/[^\s#]+)[ \t]*$/m)?.[1]
  if (!permalink) throw new Error('Missing permalink in the airport subscription guide')
  const headings = /^###[ \t]+(?:<img\b([^>]*)>[ \t]*)?([^\n<]+?)[ \t]+\{#(provider-[\w-]+)\}[ \t]*$/gm
  for (const [, img, title, anchor] of subscriptions.matchAll(headings)) {
    const name = title.trim()
    const subscriptionUrl = `${permalink}#${anchor}`
    const logo = img?.match(/\bsrc=["'](\/[^"']+)["']/)?.[1]
    const airport = byAnchor.get(anchor) || byName.get(nameKey(name))
    if (airport) {
      airport.subscriptionUrl = subscriptionUrl
      airport.logo ??= logo
      if (nameKey(airport.name) !== nameKey(name)) airport.aliases = [name]
    } else {
      airports.push({
        id: anchor.slice('provider-'.length), name, logo,
        inviteUrl: subscriptionOnlyInvites[anchor], subscriptionUrl, group: '订阅与客户端资料',
      })
    }
  }
  const featured = homepagePriority
    .map(anchor => byAnchor.get(anchor))
    .filter(airport => airport !== undefined)
  const records = indexSubscriptions(subscriptions, catalog)
  return [...featured, ...airports.filter(airport => !featured.includes(airport))].sort((a, b) =>
    clientPriority(a.id, records[a.id]?.group) - clientPriority(b.id, records[b.id]?.group),
  )
}

export const homeAirportDirectory: Plugin = app => ({
  name: 'sellvpn-home-airport-directory',
  async extendsPage(page) {
    if (page.path !== '/airports/' && page.path !== '/posts/airport-official-links-2026/') return
    const sources = [
      app.dir.source('reviews.md'),
      app.dir.source('机场推荐/机场订阅客户端与地区.md'),
      airportCatalogFile,
    ]
    const [reviews, subscriptions, catalog] = await Promise.all(sources.map(file => readFile(file, 'utf8')))
    page.data.homeAirports = collectAirports(JSON.parse(catalog), reviews, subscriptions)
    page.deps.push(...sources)
  },
})
