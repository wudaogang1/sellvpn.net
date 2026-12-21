import { expect, test } from '@playwright/test'

test('免费机场显示风险、筛选结果和两种订阅地址', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.route('**/sub/status.json', route => route.fulfill({
    json: { count: 20, removed: 3, updatedAt: new Date().toISOString() },
  }))
  await page.goto('/free/')
  await expect(page.getByText(/TCP 通过 20 个 · 剔除 3 个/)).toBeVisible()
  await expect(page.getByText('风险提示', { exact: true })).toBeVisible()
  await expect(page.getByText(/08:23 和 20:23/)).toBeVisible()
  for (const [name, file] of [['Clash', 'clash.yaml'], ['V2Ray', 'v2ray.txt']]) {
    await page.getByRole('button', { name: '复制 ' + name + ' 地址' }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL('/sub/' + file, page.url()).href)
  }
})

test('订阅状态不可读时提示重试并禁用复制', async ({ page }) => {
  await page.route('**/sub/status.json', route => route.fulfill({ status: 503 }))
  await page.goto('/free/')
  await expect(page.getByText(/无法读取订阅信息/)).toBeVisible()
  await expect(page.getByRole('button', { name: '复制 Clash 地址' })).toBeDisabled()
  await expect(page.getByRole('button', { name: '复制 V2Ray 地址' })).toBeDisabled()
})

test('首页导航的免费机场入口直达订阅页', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile) await page.getByRole('button', { name: 'mobile navigation' }).click()
  const link = page.getByRole('link', { name: '免费机场', exact: true })
  await expect(link).toHaveAttribute('href', '/free/')
  await expect(page.locator('a[href^="/speedtest/"]')).toHaveCount(0)
  await link.click()
  await expect(page).toHaveURL(/\/free\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('免费机场订阅')
})
