import { expect, test, type Page } from '@playwright/test'

const listSelector = '.vp-post-list'
const cardSelector = '.vp-post-item'

async function expectArticleList(page: Page) {
  const list = page.locator(listSelector)
  const cards = list.locator(cardSelector)
  await expect(cards).toHaveCount(15)
  await expect(cards.first()).toBeVisible()
  await expect(cards.first()).toBeInViewport()
  await expect(list).toHaveCSS('opacity', '1')

  const titles = cards.locator('h3 a[href^="/"]')
  await expect(titles).toHaveCount(15)
  expect((await titles.allTextContents()).every(title => title.trim().length > 0)).toBe(true)
  return cards
}

test.describe('文章列表的静态首屏', () => {
  test.use({ javaScriptEnabled: false })

  test('无需 JavaScript 即可阅读首卡和末卡', async ({ page }) => {
    await page.goto('/blog/')
    const cards = await expectArticleList(page)
    await expect(cards.first()).toHaveCSS('opacity', '1')
    await cards.last().scrollIntoViewIfNeeded()
    await expect(cards.last()).toBeInViewport()
    await expect(cards.last()).toHaveCSS('opacity', '1')
  })
})

declare global {
  interface Window {
    dimmedBlogElement?: string
  }
}

test('首屏、滚动和从标签页返回时卡片始终可见', async ({ page, colorScheme }) => {
  // 记录帧间的淡入。只检查动画结束时的透明度会漏掉首屏空白。
  await page.addInitScript(({ listSelector, cardSelector }) => {
    function sample() {
      const list = document.querySelector(listSelector)
      if (list) {
        for (const element of [list, ...list.querySelectorAll(cardSelector)]) {
          const opacity = getComputedStyle(element).opacity
          if (opacity !== '1')
            window.dimmedBlogElement ??= `${element.className} opacity=${opacity}`
        }
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }, { listSelector, cardSelector })

  await page.goto('/blog/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme ?? 'light')
  await page.waitForFunction(() => Object.hasOwn(document.getElementById('app') ?? {}, '__vue_app__'))
  const cards = await expectArticleList(page)
  const initialTitles = await cards.locator('h3 a').allTextContents()
  await cards.last().scrollIntoViewIfNeeded()
  await expect(cards.last()).toBeInViewport()

  const tabs = page.getByRole('navigation', { name: '文章索引' })
  await tabs.getByRole('link', { name: '标签', exact: true }).click()
  await expect(page.getByRole('heading', { name: '按标签浏览文章' })).toBeVisible()
  await tabs.getByRole('link', { name: '全部文章', exact: true }).click()
  await expect(cards.first()).toBeInViewport()
  await expect(cards.locator('h3 a')).toHaveText(initialTitles)
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  expect(await page.evaluate(() => window.dimmedBlogElement)).toBeUndefined()
})
