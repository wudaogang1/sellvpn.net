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
