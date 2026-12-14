import { expect, test } from '@playwright/test'
import catalog from '../../data/airports.json' with { type: 'json' }

test('官网入口首屏可用，支持别名、筛选、复制与独立统计', async ({ page }) => {
  await page.addInitScript(() => {
    window.zaraz = { track: (event) => {
      document.documentElement.dataset[event] = String(Number(document.documentElement.dataset[event] || 0) + 1)
    } }
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (value: string) => { document.documentElement.dataset.copied = value },
    } })
    document.addEventListener('click', e => {
      if ((e.target as Element)?.closest('[data-entry]')) e.preventDefault()
    }, true)
  })
  await page.goto('/posts/airport-official-links-2026/')
  const html = page.locator('html')
  const links = page.locator('.entries a[rel~=sponsored]')
  await expect(links).toHaveCount(36)
  await expect(links.first()).toBeInViewport({ ratio: 1 })
  await expect(html).toHaveAttribute('data-affiliate_impression', /[1-9]/)
  const targets = await links.evaluateAll(nodes => nodes.map(n => [n.getAttribute('data-entry'), n.getAttribute('href')]))
  for (const [id, url] of targets) expect(url).toBe(catalog.find(item => item.id === id)?.entryUrl)
  await links.first().click()
  await expect(html).toHaveAttribute('data-affiliate_click', '1')
  const input = page.getByRole('searchbox', { name: '搜索机场名称或别名' })
  await input.fill('小明')
  await expect(page.locator('[data-entry]:visible')).toHaveCount(1)
  await page.getByRole('button', { name: '有优惠码', exact: true }).click()
  await page.getByText('清除搜索和筛选').click()
  await input.fill('Xx Yun')
  await page.getByRole('button', { name: '复制优惠码' }).click()
  await expect(html).toHaveAttribute('data-copied', 'xxyun')
  await expect(html).toHaveAttribute('data-coupon_copy', '1')
  await expect(page.locator('.vp-doc .table-scroll-hint').last()).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
})
