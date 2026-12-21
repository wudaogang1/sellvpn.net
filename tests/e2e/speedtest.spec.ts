import { expect, test } from '@playwright/test'

test('旧测速入口跳转到免费机场，不再发出测速或出口 IP 查询请求', async ({ page }) => {
  const requests: string[] = []
  await page.route(/speed\.cloudflare\.com|api\.github\.com\/repos\/[^/]+\/airport-benchmark/, route => {
    requests.push(route.request().url())
    return route.abort()
  })
  await page.goto('/speedtest/#free')
  await expect(page).toHaveURL(/\/free\/(#free)?$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('免费机场订阅')
  await expect(page.getByRole('button', { name: '复制 Clash 地址' })).toBeVisible()
  await expect(page.getByText('开始测速', { exact: true })).toHaveCount(0)
  await expect(page.getByText('在线测速', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('region', { name: '当前网络' })).toHaveCount(0)
  expect(requests).toEqual([])
})
