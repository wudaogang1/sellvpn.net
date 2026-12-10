import type { Markdown } from 'vuepress/markdown'

type Token = ReturnType<Markdown['parse']>[number]

export interface ExplorerPlan {
  name: string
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

function readPlan(cells: Token[]): ExplorerPlan | undefined {
  if (cells.length !== planHeaders.length) return

  const [provider, coupon, price, features, evidence, review] = cells
  const inviteUrl = provider.children?.find(child => child.type === 'link_open')?.attrGet('href')
  const reviewUrl = review.children?.find(child => child.type === 'link_open')?.attrGet('href')
  if (!inviteUrl || !reviewUrl) return

  return {
    name: cellText(provider),
    inviteUrl,
    reviewUrl,
    reviewLabel: cellText(review),
    coupon: cellText(coupon),
    couponCode: coupon.children?.find(child => child.type === 'code_inline')?.content || '',
    priceText: cellText(price),
    features: cellText(features),
    evidence: cellText(evidence),
  }
}

export function planExplorerMarkdown(md: Markdown): void {
  md.core.ruler.after('inline', 'sellvpn-plan-explorer', state => {
    if (state.env.frontmatter?.planExplorer !== true) return

    const tokens = state.tokens
    const label = tokens.findIndex((token, i) => token.content === planHeaders[0] && tokens[i - 1]?.type === 'th_open')
    if (label < 0) return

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
    if (headers?.length !== planHeaders.length || !headers.every((cell, i) => cell.content === planHeaders[i])) return
    const plans = data.map(readPlan)
    if (!plans.length || plans.some(plan => !plan)) return

    const component = new state.Token('html_block', '', 0)
    component.content = `<PlanExplorer :plans="${md.utils.escapeHtml(JSON.stringify(plans))}" />\n`
    tokens.splice(start, end - start + 1, component)
  })
}
