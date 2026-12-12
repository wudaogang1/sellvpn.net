import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const article = '/posts/vpn-airport-ranking-2026/'
const rows = '#plan-results > details'

async function openFilters(page: Page, query = '') {
  await page.goto(`${article}${query}#plans`)
  await expect(page.getByRole('searchbox', { name: '搜索服务商' })).toBeEnabled()
  if (!await page.locator('#pe-budget').isVisible()) {
    await page.locator('.pe-filter-toggle').click()
  }
  await expect(page.locator('#pe-budget')).toBeVisible()
}

async function expectProviders(page: Page, ids: string[]) {
  await expect.poll(() => page.locator(rows).evaluateAll(entries =>
    entries.map(entry => entry.getAttribute('data-id')).sort(),
  )).toEqual([...ids].sort())
}

test.describe('套餐表的静态内容', () => {
  test.use({ javaScriptEnabled: false })

  test('无需脚本即可查看 25 家套餐并展开单家测评链接', async ({ page }) => {
    await page.goto(`${article}#plans`)
    await expect(page.locator(`${rows} > summary:visible`)).toHaveCount(25)
    const provider = page.locator(`${rows}[data-id="wangjikuai"]`)
    await expect(provider.locator('summary')).toContainText('6.80')
    await provider.locator('summary').click()
    await expect(provider.locator('a[href="/posts/wangjikuai-review-2026/"]')).toBeVisible()
  })
})

test('低价深链只含月付，切换按量和重置均更新候选', async ({ page }) => {
  await openFilters(page, '?budget=under10')
  const budget = page.locator('#pe-budget')
  await expect(budget).toHaveValue('under10')
  await expectProviders(page, ['xxyun', 'xiaomingcloud', 'xinghuayun', 'chongshangyunxiao'])
  await budget.selectOption('traffic')
  await expectProviders(page, ['wangjikuai', 'xiaomingcloud', 'xxyun', 'wuyou', 'u1s1', 'shanshuiyun'])
  await expect(page.locator('#plan-xxyun summary')).toContainText('66.66')
  await expect(page.locator('#plan-u1s1 summary')).toContainText('本档未通过')
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await expect(page.locator(rows)).toHaveCount(25)
})

test('按参考档区分验券通过、未通过及过期，测速样本单独筛选', async ({ page }) => {
  await openFilters(page)
  const proof = page.locator('#pe-proof')
  await proof.selectOption('passed')
  await expectProviders(page, ['xxyun', 'jisu123', 'kuaili', 'shanshuiyun', 'yunjiexian', 'shenxing', 'u1s1'])
  await proof.selectOption('rejected')
  await expectProviders(page, ['shandianshu', 'dalaoyun', 'liulianyun'])
  await proof.selectOption('expired')
  await expectProviders(page, ['huanqiuti'])
  await proof.selectOption('sample')
  await expectProviders(page, ['wangjikuai', 'xxyun', 'kuaili', 'dalaoyun', 'liulianyun'])
})

test('订阅深链叠加流量和设备条件后，按折算成本排序并对比', async ({ page }) => {
  await openFilters(page, '?client=supported')
  await expect(page.locator('#pe-client')).toHaveValue('supported')
  await expect(page.locator(rows)).toHaveCount(9)
  await page.locator('#pe-volume').selectOption('200')
  await page.locator('#pe-devices').selectOption('3')
  await page.locator('#pe-sort').selectOption('cost')
  await expectProviders(page, ['xiaomingcloud', 'jisu123'])
  await expect(page.locator(rows).first()).toHaveAttribute('data-id', 'xiaomingcloud')

  for (const id of ['xiaomingcloud', 'jisu123']) {
    await page.locator(`${rows}[data-id="${id}"] input[type="checkbox"]`).check()
  }
  const comparison = page.locator('#pe-compare')
  await expect(comparison).toBeVisible()
  await expect(comparison).toContainText('¥2.50')
  await expect(comparison).toContainText('¥8.00')
})

test('地区筛选、三家上限、单档链接及导出内容一致', async ({ page }) => {
  await openFilters(page)
  await page.locator('#pe-region').selectOption('德国')
  await expectProviders(page, ['wangjikuai', 'xxyun', 'jisu123', 'cocoduck'])
  const checks = page.locator(rows).getByRole('checkbox')
  for (let index = 0; index < 3; index++) await checks.nth(index).check()
  await expect(checks.nth(3)).toBeDisabled()
  await page.getByRole('button', { name: '查看对比' }).click()
  await expect(page.locator('#pe-compare')).toBeInViewport()
  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect(checks.nth(3)).toBeEnabled()

  await page.locator('#pe-region').selectOption('')
  await page.locator('#pe-proof').selectOption('rejected')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '导出 CSV' }).click(),
  ])
  const csv = await readFile(await download.path(), 'utf8')
  expect(csv.split('\r\n')).toHaveLength(4)
  expect(csv).toContain('福云未通过')
  expect(csv).not.toContain('invite_code')
  expect(csv).toContain(article + '#plan-dalaoyun')
  await page.goto(article + '#plan-dalaoyun')
  await expect(page.locator('#plan-dalaoyun[open] .pe-report')).toBeVisible()
  await page.goto(article + '#plan-kuaili')
  await expect(page.locator('#plan-kuaili[open] .pe-report')).toBeVisible()
})

test('按客户端筛选并从测评返回，保留条件、选中档和展开内容', async ({ page }) => {
  await openFilters(page)
  await page.locator('#pe-client').selectOption('shadowrocket')
  await expect(page.locator(rows)).toHaveCount(7)
  await page.locator('#pe-budget').selectOption('under20')
  await page.locator('#pe-region').selectOption('香港')
  await expectProviders(page, ['xiaomingcloud', 'shanshuiyun', 'jisu123', 'cocoduck', 'chongshangyunxiao'])
  const row = page.locator('#plan-jisu123')
  await row.getByRole('checkbox').check()
  await row.locator('summary').click()
  await row.locator('.pe-report').click()
  await expect(page).toHaveURL(/jisu123-review/)
  await page.goBack()
  await expect(page.locator('#pe-client')).toHaveValue('shadowrocket')
  await expect(page.locator(rows)).toHaveCount(5)
  await expect(row.getByRole('checkbox')).toBeChecked()
  await expect(row.locator('.pe-report')).toBeVisible()
})

test('一次性包的链接直接展开正确档位，返回不会带回月付设备数', async ({ page }) => {
  await page.goto(article + '?budget=traffic#plan-xiaomingcloud')
  const pack = page.locator('#plan-xiaomingcloud[open]')
  await expect(pack.locator('.pe-report')).toBeVisible()
  await expect(pack.locator('summary')).toContainText('¥20')
  await expect(pack.locator('summary')).toContainText('3 台')
  await expect(pack.locator('.pe-links a').filter({ hasText: '本档链接' })).toHaveAttribute('href', article + '?budget=traffic#plan-xiaomingcloud')
  await pack.locator('.pe-report').click()
  await expect(page).toHaveURL(/xiaomingcloud-review/)
  await page.goBack()
  await expect(pack.locator('.pe-report')).toBeVisible()
  await expect(pack.locator('summary')).toContainText('365 天')
})

test('同一品牌的月付与一次性包分别保留价格、设备限制和验券记录', async ({ page }) => {
  await openFilters(page)
  const pack = page.locator('#plan-xiaomingcloud')
  await pack.getByRole('checkbox').check()
  await page.locator('#pe-budget').selectOption('traffic')
  await expect(pack.getByRole('checkbox')).not.toBeChecked()
  await pack.getByRole('checkbox').check()
  const comparison = page.locator('#pe-compare')
  await expect(comparison.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '原价', exact: true }) }).getByRole('cell')).toHaveText(['¥5/月', '¥20 一次性'])
  await expect(comparison.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '同时在线', exact: true }) }).getByRole('cell')).toHaveText(['不限台数', '3 台'])
  await expect(comparison.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '验券结果', exact: true }) }).getByRole('cell')).toHaveText(['按原价比较', '按原价比较'])
})
