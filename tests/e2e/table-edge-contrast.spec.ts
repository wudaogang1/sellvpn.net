import { expect, test } from '@playwright/test'

test('极搜表格横滚 16px 后保留渐隐提示，快搜链接在右缘仍达到 4.5:1', async ({ page }) => {
  await page.goto('/posts/telegram-jisou-shutdown/')
  const link = page.getByRole('link', { name: '打开快搜 @kuai' })
  const frame = page.locator('.table-frame').filter({ has: link })
  const scroll = frame.locator('.table-scroll')
  await expect(frame.locator('.table-scroll-hint')).toBeVisible()
  await link.evaluate(el => el.closest('tr')!.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await scroll.evaluate(el => { el.scrollLeft = 16 })
  expect(await scroll.evaluate(el => el.scrollLeft)).toBe(16)

  // Sample the link cell's empty top padding. It has the same painted background
  // as the glyphs, including the scroll shadow, without font antialiasing.
  const { clip, color } = await link.evaluate(el => {
    const cell = el.closest('td')!.getBoundingClientRect()
    const viewport = el.closest<HTMLElement>('.table-scroll')!
    const right = viewport.getBoundingClientRect().left + viewport.clientLeft + viewport.clientWidth
    const x = Math.ceil(cell.left) + 1
    return {
      clip: { x, y: Math.ceil(cell.top) + 2, width: Math.floor(right) - x, height: 1 },
      color: getComputedStyle(el).color,
    }
  })
  const strip = await page.screenshot({ clip, scale: 'css' })
  const { minimum, edgeContrast } = await page.evaluate(async ({ png, color }) => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + png
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = 1
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    const pixels = ctx.getImageData(0, 0, image.width, 1).data
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)

    function luminance(rgb: Uint8ClampedArray) {
      const [r, g, b] = Array.from(rgb, byte => {
        const s = byte / 255
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    function contrast(a: number, b: number) {
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    }
    const text = luminance(ctx.getImageData(0, 0, 1, 1).data)
    const backgrounds: number[] = []
    for (let i = 0; i < pixels.length; i += 4)
      backgrounds.push(luminance(pixels.subarray(i, i + 3)))
    return {
      minimum: Math.min(...backgrounds.map(bg => contrast(text, bg))),
      edgeContrast: contrast(backgrounds[0], backgrounds[backgrounds.length - 1]),
    }
  }, { png: strip.toString('base64'), color })
  expect(edgeContrast, '右缘渐隐应与同一单元格内部有可见色差').toBeGreaterThan(1.05)
  expect(minimum, '链接文字与整段渐隐背景的最低对比度').toBeGreaterThanOrEqual(4.5)
})
