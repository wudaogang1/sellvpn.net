import { expect, test } from '@playwright/test'

test('归档、订阅页、教程和 404 页与首页共用顶部导航和页脚', async ({ page, isMobile }) => {
  const nav = page.locator('.vp-navbar')
  const positions = () => nav.locator('.sellvpn-nav-logo, .vp-navbar-menu, .mini-search-button, .vp-navbar-hamburger')
    .evaluateAll(items => items.map(item => {
      const { x, y, width, height } = item.getBoundingClientRect()
      return [x, y, width, height].map(Math.round)
    }))

  await page.goto('/')
  await expect(nav.locator('.mini-search-button')).toBeVisible()
  const home = await positions()
  const footer = page.locator('#site-footer')
  const footerLinks = () => footer.locator('a').evaluateAll(links => links.map(a => a.getAttribute('href')))
  const links = await footerLinks()
  await expect(footer.locator('nav a')).toHaveCount(6)
  const profiles = await page.locator('.journal-social a[href^="https://x.com/"], .journal-social a[href^="https://wa.me/"]')
    .evaluateAll(items => items.map(a => a.getAttribute('href')))
  expect(profiles).toEqual(['https://x.com/Pinkmanone', expect.stringMatching(/^https:\/\/wa\.me\//)])
  expect(links).toEqual(expect.arrayContaining(profiles))
  expect(links.filter(link => link?.startsWith('https://x.com/'))).toEqual([profiles[0]])
  for (const [path, label] of [
    ['/about/', '关于'],
    ['/blog/archives/', '归档'],
    ['/free/', '免费机场'],
    ['/blog/clash-verge/', '教程'],
    ['/404.html', ''],
  ]) {
    await page.goto(path)
    await expect(nav.locator('.sellvpn-nav-logo')).toBeVisible()
    await expect.poll(positions, { message: path }).toEqual(home)
    await expect(footer).toHaveCSS('max-width', '1000px')
    await expect(footer.locator('a')).toHaveCount(links.length)
    expect(await footerLinks()).toEqual(links)
    if (path === '/about/') {
      const contacts = page.getByRole('navigation', { name: '我的社交账号' })
      await expect(contacts).toBeVisible()
      expect(await contacts.locator('a').evaluateAll(items => items.map(a => a.getAttribute('href')))).toEqual(profiles)
    }
    if (!isMobile && label) {
      const current = nav.locator('.navbar-menu-link.active, .vp-navbar-menu-group.active > .button .text')
      await expect(current).toHaveText(label)
      await expect(current).toHaveCSS('text-decoration-line', 'underline')
    }
  }
})

test('教程菜单按系统列出客户端入口', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile) await page.locator('.vp-navbar-hamburger').click()
  const menu = page.locator(isMobile ? '.vp-nav-screen-menu-group' : '.vp-navbar-menu-group')
    .filter({ has: page.getByText('教程', { exact: true }) })
  const toggle = menu.locator('> .button')
  if (isMobile) await toggle.click()
  else await toggle.hover()
  for (const system of ['iOS / iPadOS', 'Android', 'HarmonyOS', 'Windows', 'macOS', 'Linux']) {
    await expect(menu.getByText(system, { exact: true })).toBeVisible()
  }
  for (const system of ['Android', 'Windows', 'macOS', 'Linux']) {
    const group = menu.locator(isMobile ? '.vp-nav-screen-menu-group-section' : '.vp-menu-group')
      .filter({ has: page.getByText(system, { exact: true }) })
    await expect(group.getByRole('link', { name: /FlClash/ })).toHaveAttribute(
      'href', system === 'Android' ? '/blog/flclash-android/' : '/blog/flclash/',
    )
  }
  for (const [name, count] of [['v2rayN', 3], ['v2rayNG', 1], ['Hiddify', 5]] as const) {
    const links = menu.getByRole('link', { name: `${name} 教程` })
    await expect(links).toHaveCount(count)
    await expect(links.first()).toHaveAttribute('href', `/blog/${name.toLowerCase()}/`)
  }
  await menu.getByText('Clash Mi 下载', { exact: true }).last().click()
  await expect(page).toHaveURL(/\/blog\/clashmi\/#android-harmony-windows-linux$/)
  await expect(page.locator('#android-harmony-windows-linux')).toBeInViewport()
})

for (const client of ['v2rayN', 'v2rayNG', 'Hiddify']) {
  test(`${client} 教程配图正常加载并提供官方下载入口`, async ({ page }) => {
    await page.goto(`/blog/${client.toLowerCase()}/`)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(client)
    const figures = page.locator('img[src^="/images/client-guides/"]')
    await expect(figures).toHaveCount(2)
    for (const figure of await figures.all()) {
      await figure.scrollIntoViewIfNeeded()
      await expect.poll(() => figure.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    }
    await expect(page.locator('a[href*="/releases/latest"]').first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

for (const [edition, path, other, count] of [
  ['桌面版', '/blog/flclash/', '/blog/flclash-android/', 22],
  ['安卓版', '/blog/flclash-android/', '/blog/flclash/', 40],
] as const) {
  test(`FlClash ${edition}按平台配图，支持放大并链接另一版`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(`FlClash ${edition}`)
    const article = page.locator('.vp-doc.plume-content')
    await expect(article.locator('a[href*="/releases/latest"]')).toBeVisible()
    await expect(article.locator(`p a[href="${other}"]`)).toBeVisible()
    const images = article.locator('img')
    await expect(images).toHaveCount(count)
    const paths = await images.evaluateAll(list => list.map(img => img.getAttribute('src')))
    expect(new Set(paths).size).toBe(count)
    const platform = edition === '安卓版' ? /\/flclash\/android\// : /\/flclash\/(mac|download)\//
    for (const src of paths)
      expect(src).toMatch(platform)

    // Include the optional steps inside collapsed sections, even with lazy loading.
    await images.evaluateAll(list => Promise.all(list.map(async img => {
      if (!(img instanceof HTMLImageElement)) throw new Error('Expected an image')
      img.loading = 'eager'
      await img.decode()
    })))
    await images.first().click()
    const viewer = page.getByRole('dialog')
    await expect(viewer).toBeFocused()
    await expect(viewer.getByRole('button', { name: '缩放' })).toBeVisible()
    await viewer.getByRole('button', { name: '关闭' }).click()
    await expect(viewer).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
