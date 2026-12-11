import { expect, test } from '@playwright/test'

test('普通表格按需提示横向滚动，入口监测的末列和完整时间可达', async ({ page, isMobile }) => {
  await page.goto('/posts/airport-official-links-2026/')
  const frames = page.locator('.vp-doc .table-frame')
  const scroll = frames.first().locator('.table-scroll')
  const hint = frames.first().locator('.table-scroll-hint')
  const first = scroll.locator('th').first()
  if (isMobile) {
    await expect(hint).toBeVisible()
    await expect(frames.last().locator('.table-scroll-hint')).toBeHidden()
    await expect(first).toHaveCSS('position', 'sticky')
    const start = await first.evaluate(cell => cell.getBoundingClientRect().left)
    await scroll.focus()
    await expect.poll(async () => {
      await page.keyboard.press('ArrowRight')
      return scroll.evaluate(el => el.scrollWidth - el.clientWidth - el.scrollLeft)
    }, { intervals: [50] }).toBeLessThanOrEqual(1)
    expect(await first.evaluate(cell => cell.getBoundingClientRect().left)).toBeCloseTo(start, 0)
    const last = await scroll.locator('th').last().boundingBox()
    expect(last!.x + last!.width).toBeLessThanOrEqual(await scroll.evaluate(el => el.getBoundingClientRect().right + 1))
  } else {
    await expect(scroll).not.toHaveAttribute('tabindex', '0')
    await expect(hint).toBeHidden()
  }

  await page.goto('/status/')
  const table = page.locator('.status-table')
  await expect(table.locator('th')).toHaveCount(5)
  const row = table.locator('tbody tr').filter({ has: page.locator('time') }).first()
  await expect(row).toHaveCSS('display', isMobile ? 'grid' : 'table-row')
  const time = row.locator('time')
  await expect(time).toHaveAttribute('datetime', /T[\d:.]+Z$/)
  const utc = (await time.getAttribute('datetime'))!
  await expect(time).toHaveAttribute('title', utc)
  await expect(time).toHaveText(utc.slice(isMobile ? 5 : 0, 16).replace('T', ' '), { useInnerText: true })
  const review = row.locator('td:last-child a')
  await expect(review).toHaveText(isMobile ? '→' : '查看测评', { useInnerText: true })
  await expect(review).toHaveAccessibleName(/站内测评/)
  await row.scrollIntoViewIfNeeded()
  await expect(review).toBeInViewport({ ratio: 1 })
  const target = new URL((await review.getAttribute('href'))!, page.url()).href
  await review.click()
  await expect(page).toHaveURL(target)
})

test('主榜单和测评目录在小屏显示列标签，25 家套餐支持筛选及展开', async ({ page, isMobile }) => {
  for (const [path, count] of [['/reviews/', 3], ['/posts/vpn-airport-ranking-2026/', 2]] as const) {
    await page.goto(path)
    const tables = page.locator('.table-scroll--cards > table')
    await expect(tables).toHaveCount(count)
    for (const table of await tables.all()) {
      const row = table.locator('tbody tr').first()
      await expect(row).toHaveCSS('display', isMobile ? 'block' : 'table-row')
      const headers = await table.locator('th').allTextContents()
      const labels = await row.locator('td').evaluateAll(cells => cells.map(cell => cell.getAttribute('data-label')))
      expect(labels).toEqual(headers)
      if (isMobile) {
        const label = await row.locator('td').nth(1).evaluate(cell => getComputedStyle(cell, '::before').content)
        expect(label).toContain(headers[1])
      }
    }
  }

  const plans = page.locator('#plan-results details')
  await expect(plans).toHaveCount(25)
  await page.getByRole('searchbox', { name: '搜索服务商' }).fill('XXYUN')
  await expect(plans).toHaveCount(1)
  await plans.locator('summary').click()
  const coupon = plans.locator('dt').filter({ hasText: '优惠说明' }).locator('+ dd')
  await expect(coupon).toBeVisible()
  await expect(coupon).toContainText('xxyun')
  await expect(plans.getByRole('link', { name: /阅读测评/ })).toHaveAttribute('href', /xxyun-review/)
})
