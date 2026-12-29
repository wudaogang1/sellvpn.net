import { expect, test } from '@playwright/test'

const guide = '/posts/vpn-airport-ranking-2027/'
const entries = '#plan-results > details'

test.describe('2027 机场推荐的完整名录', () => {
  test.use({ javaScriptEnabled: false })

  test('静态文章与机场名录逐行对应，包括注册入口和两家仅有订阅资料的机场', async ({ page }) => {
    await page.goto('/airports/')
    const directory = await page.locator('#airport-list > li').evaluateAll(items =>
      items.map(item => [item.getAttribute('data-id'), item.querySelector('a.airport-name')?.getAttribute('href')]),
    )
    expect(directory.slice(0, 2).map(row => row[0])).toEqual(['wangjikuai', 'xxyun'])
    await page.goto(guide)
    await expect(page.locator('h1')).toContainText('机场推荐 2027｜' + directory.length + ' 家')
    const plans = await page.locator(entries).evaluateAll(items =>
      items.map(item => [item.getAttribute('data-id'), item.querySelector('a[rel~="sponsored"]')?.getAttribute('href')]),
    )
    expect(plans).toEqual(directory)
    for (const id of ['lingmao', 'yinxingren']) {
      const item = page.locator('#plan-' + id)
      await expect(item.locator('summary')).toContainText('待核价')
      await item.locator('summary').click()
      await expect(item.locator('.pe-report')).toHaveAttribute('href', '/posts/airport-subscription-clients-regions/#provider-' + id)
    }
  })
})

test('首屏网际快车、XXYUN 均能展开对应注册入口，重置后恢复名录次序', async ({ page }) => {
  await page.goto(guide)
  const search = page.getByRole('searchbox', { name: '搜索服务商' })
  await expect(search).toBeEnabled()
  const order = () => page.locator(entries).evaluateAll(items => items.map(item => item.getAttribute('data-id')))
  const before = await order()
  expect(before.slice(0, 5)).toEqual(['wangjikuai', 'xxyun', 'flybit', 'cocoduck', '99ba'])
  for (const id of ['wangjikuai', 'xxyun']) {
    await page.locator('.comparison-picks a[href="#plan-' + id + '"]').click()
    const link = page.locator('#plan-' + id + '[open] a[rel~="sponsored"]')
    await expect(link).toBeVisible()
    await expect(link).toHaveText('前往官网注册')
  }
  await search.fill('xx云机场')
  await expect.poll(order).toEqual(['xxyun'])
  await search.clear()
  if (!await page.locator('#pe-budget').isVisible()) await page.locator('.pe-filter-toggle').click()
  await page.locator('#pe-budget').selectOption('unknown')
  await expect.poll(order).toEqual(['99ba', 'lingmao', 'yinxingren'])
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await expect.poll(order).toEqual(before)
  await expect(page.locator('.comparison-receipt img')).toHaveCount(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
