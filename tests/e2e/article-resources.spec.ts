import { expect, test } from '@playwright/test'

test('测评截图能用键盘放大并下载原图', async ({ page }) => {
  await page.goto('/posts/kuaili-review-2026/')
  const image = page.locator('.kuaili-evidence img').first()
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await image.press('Enter')
  await expect(page.locator('.pswp__button--download')).toHaveAttribute('href', /\/images\/kuaili\/plan-sen\.webp$/)
  await expect(page.locator('.pswp')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.pswp')).toHaveCount(0)
})

test('测速教程提供可下载的表格、样本和工具', async ({ page }) => {
  await page.goto('/posts/airport-speed-test-method-2026/')
  for (const file of ['manual-speedtest.csv', 'benchmark-history.csv', 'sellvpn-local-test.zip']) {
    const download = page.waitForEvent('download')
    await page.locator(`a[download][href="/${file}"]`).click()
    expect((await download).suggestedFilename()).toBe(file)
  }
})
