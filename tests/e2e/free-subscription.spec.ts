import { expect, test } from '@playwright/test'

test('GitHub 初筛结果与 Clash 自动优选分开展示', async ({ page }) => {
  await page.route('**/sub/status.json', route => route.fulfill({
    json: {
      count: 157, removed: 7, method: 'mihomo-https', checkOrigin: 'github',
      autoSelect: true, updatedAt: new Date().toISOString(),
    },
  }))
  await page.goto('/free/')
  const panel = page.locator('.free-sub')
  await expect(panel).toContainText('GitHub 初筛通过 157 个 · 剔除 7 个')
  const notice = panel.getByRole('complementary', { name: '使用前请先测试' })
  await expect(notice).toBeVisible()
  await expect(notice).toContainText('所在地区和运营商线路')
  await expect(notice).toContainText('即使通过初筛，也可能连接超时')
  await expect(notice.locator('strong')).toContainText(['连接超时', '请先在当前网络下用客户端测试'])
  await expect(panel).toContainText('默认使用「自动优选」')
  await expect(panel).toContainText('手动选节点')
  await expect(panel).toContainText('V2Ray 提供相同的节点列表，不含自动优选')
  await expect(panel).not.toContainText('国内直连')
  const warning = panel.getByRole('complementary', { name: '风险提示' })
  await expect(warning).toBeVisible()
  await expect(warning).toContainText('可能记录访问活动')
  await expect(warning).toContainText('遇到证书警告，请立即断开')
  await expect(warning.locator('strong')).toContainText(['登录重要账号', '请立即断开，切勿跳过验证'])
  await expect(warning).toContainText('无法判断节点是否可信')
  await expect(warning).toContainText('每 6 小时复测一次，会消耗流量')
  await expect(page.getByText(/刷新订阅后检查分组/)).toBeVisible()
  await page.locator('a[href="/privacy/#subscriptions"]').click()
  await expect(page.locator('#subscriptions')).toBeVisible()
  await expect(page.getByText(/不收集客户端测得的延迟/)).toBeVisible()
})

test('页首和页底按北京时间显示节点更新时间，每次进入页面只请求一次状态', async ({ page }) => {
  let updatedAt = '2026-12-22T17:05:00.000Z'
  let requests = 0
  await page.route('**/sub/status.json', route => {
    requests++
    return route.fulfill({ json: { count: 160, removed: 5, method: 'mihomo-https', updatedAt } })
  })
  await page.goto('/free/')
  const footer = page.locator('.free-sub-updated')
  const date = '2026年12月23日 01:05（北京时间）'
  await expect(page.locator('.free-sub')).toContainText(date)
  await expect(footer).toBeVisible()
  await expect(footer).toHaveText('节点最后更新于 ' + date)
  await expect(footer.locator('time')).toHaveAttribute('datetime', updatedAt)
  await expect(page.locator('.last-updated')).toHaveCount(0)
  await expect(page.locator('.vp-doc-meta .create-time')).toBeHidden()
  expect(requests).toBe(1)

  await page.locator('a[href="/privacy/#subscriptions"]').click()
  await expect(page.locator('#subscriptions')).toBeVisible()
  await expect(footer).toHaveCount(0)
  updatedAt = '2026-12-23T06:17:36.085Z'
  await page.goBack()
  await expect(footer.locator('time')).toHaveAttribute('datetime', updatedAt)
  await expect(footer).toContainText('2026年12月23日 14:17（北京时间）')
  expect(requests).toBe(2)
})

test('本地检测不标为 GitHub 初筛，自动优选仅在本批配置支持时显示', async ({ page }) => {
  const sample = { count: 10, removed: 1, method: 'mihomo-https', checkOrigin: 'local', updatedAt: new Date().toISOString() }
  let autoSelect = true
  await page.route('**/sub/status.json', route => route.fulfill({ json: { ...sample, autoSelect } }))
  await page.goto('/free/')
  const panel = page.locator('.free-sub')
  await expect(panel).toContainText('Clash 实测通过 10 个')
  await expect(panel).toContainText('默认使用「自动优选」')
  await expect(panel).not.toContainText('GitHub')
  autoSelect = false
  await page.reload()
  await expect(panel).toContainText('Clash 实测通过 10 个')
  await expect(panel).not.toContainText('自动优选')
})

test('国内直连结果显示已知运营商和测试范围', async ({ page }) => {
  await page.route('**/sub/status.json', route => route.fulfill({
    json: { count: 6, removed: 158, method: 'mihomo-cn-https', carrier: '中国联通', updatedAt: new Date().toISOString() },
  }))
  await page.goto('/free/')
  const panel = page.locator('.free-sub')
  await expect(panel).toContainText('国内直连实测通过 6 个 · 剔除 158 个')
  await expect(panel).toContainText('中国大陆（中国联通）')
  await expect(panel).toContainText('结果仅代表检测当时的这条线路')
})

test('运营商缺失或含未知内容时只显示地区，未知方式不标国内实测', async ({ page }) => {
  const panel = page.locator('.free-sub')
  const data = { count: 6, removed: 158, updatedAt: new Date().toISOString() }
  let sample: { method: string, carrier?: string } = { method: 'mihomo-cn-https' }
  await page.route('**/sub/status.json', route => route.fulfill({ json: { ...data, ...sample } }))
  await page.goto('/free/')
  await expect(panel).toContainText('从中国大陆直连')
  sample = { method: 'mihomo-cn-https', carrier: '中国联通 192.0.2.1' }
  await page.reload()
  await expect(panel).toContainText('从中国大陆直连')
  await expect(panel).not.toContainText('192.0.2.1')
  sample = { method: 'unknown', carrier: '中国联通' }
  await page.reload()
  await expect(panel).toContainText('无法识别本批节点的检测方式')
  await expect(panel).not.toContainText(/国内直连|中国联通|实测通过|TCP 通过/)
})

test('免费机场显示风险和筛选结果，Clash 和 V2Ray 订阅地址在北京时间零点跨年换日', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.clock.install({ time: '2026-12-31T15:59:00Z' })
  await page.route('**/sub/status.json', route => route.fulfill({
    json: { count: 20, removed: 3, method: 'mihomo-https', updatedAt: '2026-12-31T12:23:00Z' },
  }))
  await page.goto('/free/')
  await expect(page.getByText(/Clash 实测通过 20 个 · 剔除 3 个/)).toBeVisible()
  await expect(page.locator('.free-sub')).not.toContainText(/自动优选|GitHub 初筛/)
  await expect(page.getByText('风险提示', { exact: true })).toBeVisible()
  await expect(page.getByText(/08:23 和 20:23/)).toBeVisible()
  const panel = page.locator('.free-sub')
  const checkAddresses = async (date: string) => {
    for (const [name, extension] of [['Clash', 'yaml'], ['V2Ray', 'txt']]) {
      const address = new URL(`/sub/sellvpn.net-${date}.${extension}`, page.url()).href
      await expect(panel.getByLabel(new RegExp('^' + name))).toHaveValue(address)
      await page.getByRole('button', { name: '复制 ' + name + ' 地址' }).click()
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(address)
    }
  }
  await checkAddresses('2026-12-31')
  await page.clock.fastForward(60_000)
  await checkAddresses('2027-01-01')
  await expect(page.locator('.free-sub-updated time')).toHaveText('2026年12月31日 20:23')
})

test('旧订阅保留 TCP 检测标识', async ({ page }) => {
  await page.route('**/sub/status.json', route => route.fulfill({
    json: { count: 20, removed: 3, updatedAt: new Date().toISOString() },
  }))
  await page.goto('/free/')
  await expect(page.getByText(/TCP 通过 20 个 · 剔除 3 个/)).toBeVisible()
  await expect(page.getByText(/这批节点只检测了 TCP 端口/)).toBeVisible()
  await expect(page.locator('.free-sub')).not.toContainText(/Clash 实测通过|自动优选/)
})

test('订阅状态不可读时提示重试并禁用复制', async ({ page }) => {
  await page.route('**/sub/status.json', route => route.fulfill({ status: 503 }))
  await page.goto('/free/')
  await expect(page.getByText(/无法读取订阅信息/)).toBeVisible()
  await expect(page.locator('.free-sub-updated, .last-updated')).toHaveCount(0)
  await expect(page.getByText('使用前请先测试', { exact: true })).toBeVisible()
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
