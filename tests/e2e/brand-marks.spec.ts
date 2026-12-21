import { expect, test } from '@playwright/test'

test('三处机场列表使用等大的图标和缺图徽章，机场名录资料链接同排对齐', async ({ page, isMobile }) => {
  const size = isMobile ? 28 : 36
  const fallbackColors = []
  for (const [route, rowSelector] of [
    ['/airports/', '#airport-list > li'],
    ['/posts/vpn-airport-ranking-2026/', '#plan-results > details'],
    ['/reviews/', '.review-directory tbody tr'],
  ]) {
    await page.goto(route)
    const rows = page.locator(rowSelector)
    await expect(rows.first()).toBeVisible()
    const marks = rows.locator('.brand-mark')
    await expect(marks).toHaveCount(await rows.count())
    expect(await marks.evaluateAll((elements, expected) => elements.every(element => {
      const { width, height } = element.getBoundingClientRect()
      return width === expected && height === expected
    }), size)).toBe(true)

    const rabbit = rows.filter({ hasText: '唯兔云' }).locator('.brand-mark')
    await rabbit.scrollIntoViewIfNeeded()
    const image = rabbit.locator('img')
    await image.evaluate((el: HTMLImageElement) => el.decode())
    // Exercise the browser's image-error path even after every brand has supplied a logo.
    await image.evaluate((el: HTMLImageElement) => { el.src = 'data:image/png;base64,AAAA' })
    await expect(rabbit).toHaveAttribute('data-initial', '唯')
    await expect(rabbit).toHaveCSS('width', `${size}px`)
    fallbackColors.push(await rabbit.evaluate(el => getComputedStyle(el).backgroundColor))

    if (route === '/airports/' && isMobile) {
      for (const alias of ['边缘节点', 'AnDy Cloud']) {
        const label = page.locator('.airport-name').filter({ hasText: alias })
        await expect(label.locator('.airport-alias')).toHaveText(alias, { useInnerText: true })
        expect(await label.evaluate(el =>
          parseFloat(getComputedStyle(el.querySelector('.airport-alias')!).fontSize) < parseFloat(getComputedStyle(el).fontSize),
        )).toBe(true)
      }
      const differences = await rows.evaluateAll(elements => {
        const rowBottoms = new Map<number, number[]>()
        for (const el of elements) {
          const top = Math.round(el.getBoundingClientRect().top)
          const bottom = el.querySelector('.airport-info-links a')?.getBoundingClientRect().bottom
          if (bottom !== undefined) rowBottoms.set(top, [...rowBottoms.get(top) ?? [], bottom])
        }
        return [...rowBottoms.values()].map(bottoms => Math.max(...bottoms) - Math.min(...bottoms))
      })
      expect(Math.max(...differences)).toBeLessThanOrEqual(1)
    }
  }
  expect(new Set(fallbackColors).size).toBe(1)
})
