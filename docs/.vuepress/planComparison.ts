import { normalizeAirportQuery } from './airportSearch'
import { trafficPacks } from './planFacts'
import { clientEvidence } from './clientEvidence'
import type { ExplorerPlan } from './planExplorerMarkdown'
import { groupLabels, type Subscription } from './subscriptionGroups'
import { airportReviewBrands } from './theme/airportReviewBrands'

export const coupons = {
  passed: '本档验券通过', rejected: '本档未通过', expired: '活动已结束',
  unverified: '优惠待核', none: '按原价比较',
}

export function trafficVariant(plan: ExplorerPlan): ExplorerPlan | undefined {
  const pack = trafficPacks[plan.id]
  if (!pack) return
  const { code, coupon, evidence, ...terms } = pack
  return {
    ...plan,
    fact: { ...terms, cycle: 'once', sample: plan.fact.sample },
    priceText: '¥' + pack.price + ' 一次付清，共 ' + pack.gb + 'GB',
    couponCode: code, coupon, evidence,
    features: '按总量扣减，有效期以实际订单为准',
    reviewUrl: plan.reviewUrl.split('#')[0],
    reviewLabel: '阅读测评',
  }
}

export function planEntry(plan: ExplorerPlan, subscription?: Subscription) {
  const { fact, monitor } = plan
  const variant = fact.cycle === 'once' && Boolean(trafficPacks[plan.id])
  const key = plan.id + (variant ? '-traffic' : '')
  const citation = (variant ? '?budget=traffic' : '') + '#plan-' + plan.id
  const apps = clientEvidence[plan.id]
  const brand = airportReviewBrands[plan.reviewUrl.split('#')[0]]
  const gb = fact.gb && fact.rate ? fact.gb / fact.rate : null
  const monthly = fact.cycle === 'monthly' ? Number(fact.price) : null
  const cost = monthly && gb ? monthly * 100 / gb : null
  const unit = fact.cycle === 'monthly' ? '/月' : ' 一次性'
  const devices = fact.devices === 'unlimited' ? '不限台数' : fact.devices ? fact.devices + ' 台' : '台数待核'
  const client = subscription?.group === 'limited' ? '通用订阅受限' : groupLabels[subscription?.group ?? 'unknown']
  const status = monitor ? (monitor.available ? '入口可达' : '入口异常') : '入口待检测'
  return {
    ...plan, key, citation, apps, brand, subscription, gb, monthly, cost, devices, client, unit, status,
    search: normalizeAirportQuery([plan.name, brand?.name, fact.tier, plan.couponCode].join(' ')),
    comparison: {
      '参考套餐': fact.tier,
      '原价': fact.price ? '¥' + fact.price + unit : '待核价',
      '标称额度': fact.gb ? fact.gb + 'GB' : '待核',
      '估计可传': gb ? gb + 'GB（' + fact.rate + ' 倍）' : '倍率待核',
      '每 100GB 月付成本': cost ? '¥' + cost.toFixed(2) : monthly ? '无法折算' : '不参与',
      '同时在线': devices,
      '通用订阅': client,
      '导入记录': apps?.note ?? '具体客户端待核',
      '验券结果': coupons[fact.couponState],
      '优惠条件': plan.coupon,
      '选购限制': fact.limit,
      '价格资料日期': fact.verified,
      '网页检测': status + (monitor?.history ? '（' + monitor.history + ' 次成功）' : ''),
    },
  }
}

type Entry = ReturnType<typeof planEntry>

// Reuse the same rows as the comparison, without exporting invitation links or user input.
export function exportPlans(items: Entry[], articlePath: string) {
  if (!items.length) return
  const header = [
    '服务商', ...Object.keys(items[0].comparison), '倍率依据', '网页检测时间及来源',
    '品牌地区资料（套餐可能受限）', '本档链接', '测评或订阅资料', '第三方测速样本',
  ]
  const rows = items.map(item => [
    item.name, ...Object.values(item.comparison), item.fact.rateNote ?? '',
    item.monitor ? item.monitor.checkedAt + ' ' + item.monitor.source : '',
    item.subscription?.regions.join('、') ?? '',
    new URL(articlePath + item.citation, location.origin).href,
    new URL(item.reviewUrl, location.origin).href, item.fact.sample ?? '',
  ])
  const escape = (value: string) => {
    const safe = /^\s*[=+\-@]/.test(value) ? "'" + value : value
    return '"' + safe.replaceAll('"', '""') + '"'
  }
  const csv = [header, ...rows].map(row => row.map(escape).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'sellvpn-plans.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
