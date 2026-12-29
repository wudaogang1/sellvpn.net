import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Markdown } from 'vuepress/markdown'
import catalog from '../../data/airports.json'
import latest from '../../data/airport-status/latest.json'
import summary from '../../data/airport-status/summary-30d.json'
import { planFacts, type PlanFact } from './planFacts'
import { collectAirports } from './homeAirports'

type Token = ReturnType<Markdown['parse']>[number]

export interface ExplorerPlan {
  id: string
  fact: PlanFact
  monitor?: {
    source: string
    checkedAt: string
    available: boolean
    history?: string
  }
  name: string
  logo?: string
  subscriptionOnly?: boolean
  inviteUrl: string
  reviewUrl: string
  reviewLabel: string
  coupon: string
  couponCode: string
  priceText: string
  features: string
  evidence: string
}

const planHeaders = ['机场（注册入口）', '优惠码', '参考价格与流量', '套餐特点与使用限制', '信息状态', '详情与测试指南']

function cellText(cell: Token): string {
  return (cell.children || []).map(child => child.content).join('')
}

function readPlan(cells: Token[]): ExplorerPlan {
  if (cells.length !== planHeaders.length) throw new Error('套餐表缺少字段')

  const [provider, coupon, price, features, evidence, review] = cells
  const inviteUrl = provider.children?.find(child => child.type === 'link_open')?.attrGet('href')
  const reviewUrl = review.children?.find(child => child.type === 'link_open')?.attrGet('href')
  const airport = catalog.find(item => item.reviewPath === reviewUrl?.split('#')[0])
  if (!airport || !inviteUrl || !reviewUrl || inviteUrl !== airport.entryUrl)
    throw new Error('套餐入口或测评与目录不一致 ' + cellText(provider))

  const { id } = airport
  const fact = planFacts[id]
  // Only the first quote is comparable. A later amount may describe an upgrade or a coupon.
  const priceText = cellText(price)
  const quote = priceText.match(/[¥￥]\s*([\d.]+)\s*\/\s*(月|[\d.]+\s*GB)/i)
  const quota = priceText.match(/(\d+)\s*G(?:B)?/i)
  const couponCode = coupon.children?.find(child => child.type === 'code_inline')?.content || ''
  if (!fact || fact.price !== (quote?.[1] ?? null) || fact.gb !== (quota ? Number(quota[1]) : null)
    || fact.cycle !== (!quote ? 'unknown' : quote[2] === '月' ? 'monthly' : 'once')
    || (fact.couponState === 'none') !== !couponCode)
    throw new Error('请同步套餐表与 planFacts.ts 中的报价、流量及验券资料 ' + id)

  const observation = latest.results.find(row => row.id === id && row.entryUrl === inviteUrl)
  const counts = summary.asOf === latest.checkedAt && summary.results.find(row => row.id === id)

  return {
    id,
    fact,
    monitor: observation ? {
      source: latest.source === 'github-actions' ? 'GitHub Actions' : '本地检测',
      checkedAt: observation.checkedAt.slice(0, 16).replace('T', ' ') + ' UTC',
      available: observation.available,
      history: counts && counts.checks ? counts.availableChecks + ' / ' + counts.checks : undefined,
    } : undefined,
    name: cellText(provider),
    inviteUrl,
    reviewUrl,
    reviewLabel: reviewUrl.includes('#') ? cellText(review) : '阅读测评',
    coupon: cellText(coupon),
    couponCode,
    priceText,
    features: cellText(features),
    evidence: cellText(evidence),
  }
}

// Match the public directory, including brands with subscription notes but no standalone review.
function completeDirectory(plans: ExplorerPlan[], guide: string) {
  const byId = new Map(plans.map(plan => [plan.id, plan]))
  const ordered: ExplorerPlan[] = []
  for (const airport of collectAirports(catalog, '', guide)) {
    const { id, name, logo, inviteUrl, subscriptionUrl, reviewUrl } = airport
    const plan = byId.get(id)
    if (plan) {
      ordered.push(plan)
      continue
    }
    if (reviewUrl || !inviteUrl || !subscriptionUrl)
      throw new Error('请补齐机场套餐表或核对订阅资料 ' + id)
    ordered.push({
      id, name, logo, inviteUrl, subscriptionOnly: true,
      reviewUrl: subscriptionUrl, reviewLabel: '查看订阅资料',
      fact: {
        price: null, cycle: 'unknown', gb: null, tier: '套餐待核', verified: '暂无报价',
        limit: '先核对客户端要求和付款周期', couponState: 'unverified',
      },
      priceText: '缺少同一档位的价格、流量和有效期，暂不参与比价。',
      coupon: '未核实优惠', couponCode: '',
      features: '下单前请向客服确认所用设备能否导入订阅。',
      evidence: '仅收录订阅方式与节点地区，暂无独立套餐测评。',
    })
  }
  return ordered
}

export function planExplorerMarkdown(md: Markdown): void {
  md.core.ruler.after('inline', 'sellvpn-plan-explorer', state => {
    if (state.env.frontmatter?.planExplorer !== true) return

    const tokens = state.tokens
    const label = tokens.findIndex((token, i) => token.content === planHeaders[0] && tokens[i - 1]?.type === 'th_open')
    if (label < 0) throw new Error('缺少套餐对照表')

    const start = tokens.slice(0, label).findLastIndex(token => token.type === 'table_open')
    const end = tokens.findIndex((token, i) => i > label && token.type === 'table_close')
    const rows: Token[][] = []
    let cells: Token[] = []
    for (const token of tokens.slice(start, end)) {
      if (token.type === 'inline') cells.push(token)
      if (token.type === 'tr_close') {
        rows.push(cells)
        cells = []
      }
    }

    const [headers, ...data] = rows
    if (headers?.length !== planHeaders.length || !headers.every((cell, i) => cell.content === planHeaders[i]))
      throw new Error('请核对套餐表表头')
    let plans = data.map(readPlan)
    if (!plans.length || new Set(plans.map(p => p.id)).size !== plans.length)
      throw new Error('套餐表为空或包含重复服务商')

    if (state.env.frontmatter.fullAirportDirectory) {
      const guide = resolve('docs/机场推荐/机场订阅客户端与地区.md')
      plans = completeDirectory(plans, readFileSync(guide, 'utf8'))
      state.env.importedFiles ??= []
      state.env.importedFiles.push(guide)
    }

    const component = new state.Token('html_block', '', 0)
    component.content = `<PlanExplorer :plans="${md.utils.escapeHtml(JSON.stringify(plans))}" />\n`
    tokens.splice(start, end - start + 1, component)
  })
}
