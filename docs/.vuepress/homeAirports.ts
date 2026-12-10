import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vuepress/core'
import { airportReviewBrands } from './theme/airportReviewBrands'

export interface HomeAirport {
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

// Public invite links from the author's 2026-12-03 catalog where the review
// directory has no entry or has a different referral code.
const authorInvites: Record<string, string> = {
  'provider-lingmao': 'https://wudaogang0.civetaff.com/#/?code=NE4tKXXZ',
  'provider-yinxingren': 'https://varnexa.invisibleaff.com/#/?code=MA6zCM0Y',
  'provider-yunjiexian': 'https://wudaogang.yunjiexianaff.com/#/?code=nneZJij1',
}

function nameKey(name: string) {
  return name.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

function collectAirports(reviews: string, subscriptions: string): HomeAirport[] {
  const airports: HomeAirport[] = []
  const byName = new Map<string, HomeAirport>()
  const byAnchor = new Map<string, HomeAirport>()

  for (const [, section] of reviews.matchAll(/<section\b[^>]*\bdata-review-group\b[^>]*>([\s\S]*?)<\/section>/g)) {
    const group = section.match(/^##\s+(.+?)(?:\s+\{#[^}]+\})?\s*$/m)?.[1]
    for (const [row, name, reviewUrl] of section.matchAll(/^\|\s*\[([^\]]+)\]\((\/[^)\s]+)\)\s*\|[^\n]*/gm)) {
      const brand = airportReviewBrands[reviewUrl]
      const reviewInvite = row.match(/\|\s*\[邀请入口\]\((https?:\/\/[^)\s]+)\)\s*\|\s*$/)?.[1]
      const inviteUrl = (brand?.anchor && authorInvites[brand.anchor]) || reviewInvite
      const airport: HomeAirport = { name, reviewUrl, inviteUrl, group, logo: brand?.src }
      airports.push(airport)
      // Directory names may include a second name in parentheses.
      const names = new Set([name, ...name.split(/[（）()]/), brand?.name].filter((value): value is string => Boolean(value)))
      for (const alias of names) byName.set(nameKey(alias), airport)
      if (brand?.anchor) byAnchor.set(brand.anchor, airport)
    }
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
      airports.push({ name, logo, inviteUrl: authorInvites[anchor], subscriptionUrl, group: '订阅与客户端资料' })
    }
  }
  const featured = homepagePriority
    .map(anchor => byAnchor.get(anchor))
    .filter(airport => airport !== undefined)
  return [...featured, ...airports.filter(airport => !featured.includes(airport))]
}

export const homeAirportDirectory: Plugin = app => ({
  name: 'sellvpn-home-airport-directory',
  async extendsPage(page) {
    if (page.path !== '/') return
    const sources = [
      app.dir.source('reviews.md'),
      app.dir.source('机场推荐/机场订阅客户端与地区.md'),
    ]
    const [reviews, subscriptions] = await Promise.all(sources.map(file => readFile(file, 'utf8')))
    page.data.homeAirports = collectAirports(reviews, subscriptions)
    page.deps.push(...sources)
  },
})
