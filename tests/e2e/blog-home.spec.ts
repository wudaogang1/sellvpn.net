import { expect, test } from '@playwright/test'

test('博客首页提供原文链接、主题切换、邮件与订阅', async ({ page, request }) => {
  await page.goto('/')
  const home = page.locator('main.journal')
  await expect(home.getByRole('heading', { level: 1 })).toContainText('SellVPN')
  await expect(home.getByRole('link', { name: 'wudaogang0@outlook.com' })).toHaveAttribute('href', 'mailto:wudaogang0@outlook.com')
  await expect(home.getByRole('link', { name: '机场名录' })).toHaveAttribute('href', '/airports/')
  await expect(home.getByRole('link', { name: '订阅博客', exact: true })).toHaveAttribute('href', '/rss.xml')
  const rss = await request.get('/rss.xml')
  expect(rss.ok()).toBeTruthy()
  const xml = await rss.text()
  expect(xml).toContain('<rss version="2.0"')
  const links = home.locator('.journal-list a')
  const first = await links.first().getAttribute('href')
  expect(xml).toContain(`<link>https://sellvpn.net${first}</link>`)
  await expect(links.first()).toBeInViewport()
  for (const name of ['实用教程', '网络笔记', '机场测评', '全部']) {
    const button = home.getByRole('button', { name, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(links.first()).toBeVisible()
    if (name !== '全部') expect((await home.locator('.journal-meta').allTextContents()).every(s => s.includes(name))).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await expect(links.first()).toHaveAttribute('href', first!)
  await links.first().click()
  expect(new URL(page.url()).pathname).toBe(first)
})

test('顶部导航的友链位于关于之前，读者可以进入友链页并下载图标', async ({ page, request, isMobile }) => {
  await page.goto('/')
  const logo = await page.locator('.sellvpn-nav-logo').getAttribute('src')
  expect(logo).toBe('/sellvpn-logo.svg')
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll(
    elements => elements.map(el => (el as HTMLLinkElement).href),
  )
  expect(icons.map(url => new URL(url).pathname)).toEqual(expect.arrayContaining([logo, '/favicon.ico', '/apple-touch-icon.png']))
  for (const url of icons) {
    const icon = await request.get(url)
    expect(icon.ok()).toBeTruthy()
    expect(icon.headers()['content-type']).toMatch(/^image\//)
  }

  if (isMobile) await page.getByRole('button', { name: 'mobile navigation' }).click()
  await expect(page.getByRole('link', { name: /^(友链|关于)$/ })).toHaveText(['友链', '关于'])
  await page.getByRole('link', { name: '友链', exact: true }).click()
  await expect(page).toHaveURL(/\/friends\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('友情链接')
  const mail = page.getByRole('link', { name: 'wudaogang0@outlook.com' })
  const target = new URL((await mail.getAttribute('href'))!)
  expect(target.protocol).toBe('mailto:')
  expect(target.pathname).toBe('wudaogang0@outlook.com')
  expect(target.searchParams.get('subject')).toContain('友链')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: '下载站点图标' }).click()
  expect((await download).suggestedFilename()).toBe('sellvpn-logo.svg')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('关闭脚本仍可浏览首页文章和归档', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/')
    await expect(page.locator('.journal-list a').first()).toBeVisible()
    await page.locator('.journal-all').click()
    await expect(page.locator('.vp-post-item').first()).toBeVisible()
  } finally {
    await page.close()
  }
})
