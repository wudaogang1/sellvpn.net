import { expect, test } from '@playwright/test'

test('移动端滚动一屏后显示回顶按钮，页末仍可阅读和操作', async ({ page, colorScheme }) => {
  await page.goto('/posts/chatgpt-airport-ranking-2026/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme ?? 'light')
  await page.waitForFunction(() => Object.hasOwn(document.getElementById('app') ?? {}, '__vue_app__'))
  const button = page.getByRole('button', { name: 'back to top' })
  const height = await page.evaluate(() => innerHeight)
  await expect(button).toBeHidden()
  for (const top of [120, height]) {
    await page.evaluate(async y => {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    }, top)
    await expect(button).toBeHidden()
  }

  await page.evaluate(() => window.scrollTo({ top: innerHeight + 1, behavior: 'instant' }))
  await expect(button).toBeVisible()
  await expect(button).toHaveCSS('width', '36px')
  await expect(button).toHaveCSS('height', '36px')
  await expect(button).toHaveCSS('right', '32px')
  await expect(button).toHaveCSS('bottom', '32px')

  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { right: 10, bottom: 24 } })
  await expect(button).toHaveCSS('right', '42px')
  await expect(button).toHaveCSS('bottom', '56px')
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))

  const lastParagraph = page.locator('main .vp-doc p').last()
  await expect(lastParagraph).toBeInViewport({ ratio: 1 })
  const buttonBox = await button.evaluate(el => el.getBoundingClientRect().toJSON())
  const paragraphBottom = await lastParagraph.evaluate(el => el.getBoundingClientRect().bottom)
  expect(paragraphBottom).toBeLessThanOrEqual(buttonBox.top)
  const footerLinks = page.locator('.vp-footer a')
  await expect(footerLinks.first()).toBeInViewport()
  const coveredLinks = await footerLinks.evaluateAll((links, button) => links.filter(link =>
    Array.from(link.getClientRects()).some(rect =>
      rect.right > button.left && rect.left < button.right && rect.bottom > button.top && rect.top < button.bottom,
    ),
  ).map(link => link.textContent), buttonBox)
  expect(coveredLinks).toEqual([])

  await button.click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(button).toBeHidden()
})
