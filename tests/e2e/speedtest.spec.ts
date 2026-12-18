import { expect, test } from '@playwright/test'

test('静态测速页能查询线路和导出结果，不收集订阅', async ({ page }) => {
  const headers = { 'Access-Control-Allow-Origin': '*' }
  await page.route('https://api.github.com/repos/*/airport-benchmark/git/trees/**',
    route => route.fulfill({ headers, json: { tree: [] } }))
  await page.route('https://speed.cloudflare.com/cdn-cgi/trace',
    route => route.fulfill({ headers, body: 'ip=192.0.2.10\nloc=JP\n' }))
  await page.route('https://speed.cloudflare.com/__down?bytes=4194304',
    route => route.fulfill({ headers, body: Buffer.alloc(4194304) }))
  await page.goto('/speedtest/')
  const network = page.getByRole('region', { name: '当前网络' })
  await expect(network).toContainText('192.0.2.10')
  await expect(network).toContainText('日本')
  await network.getByRole('button', { name: '隐藏 IP' }).click()
  await expect(network).not.toContainText('192.0.2.10')
  await expect(page.getByLabel('机场订阅链接')).toHaveCount(0)
  await page.getByRole('button', { name: '开始测速', exact: true }).click()
  await expect(page.getByText('本次浏览记录')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出 CSV', exact: true }).click()
  expect((await download).suggestedFilename()).toBe('sellvpn-speed.csv')
  await page.getByText('没有订阅链接？', { exact: false }).click()
  await expect(page.getByRole('link', { name: '下载空白记录表' })).toHaveAttribute('href', '/manual-speedtest.csv')
  await expect(page.getByRole('link', { name: '在 GitHub 提交脱敏资料' })).toHaveAttribute('href', 'https://github.com/wudaogang1/airport-benchmark/issues/new')
  await page.getByText('想一次测多个节点？', { exact: false }).click()
  await expect(page.locator('a[download][href="/sellvpn-local-test.zip"]')).toBeVisible()
  await expect(page.getByLabel('按机场筛选')).toBeVisible()
})

test('从测速教程进入本地工具说明时直接显示操作步骤', async ({ page }) => {
  await page.route('https://api.github.com/**', route => route.abort())
  await page.route('https://speed.cloudflare.com/**', route => route.abort())
  await page.goto('/posts/airport-speed-test-method-2026/')
  await page.getByRole('link', { name: '本地运行说明' }).click()
  await expect(page.locator('#local-test a[download]')).toBeVisible()
  await expect(page.locator('#local-test summary')).toBeInViewport()
})
