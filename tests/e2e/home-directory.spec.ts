import { readFileSync } from 'node:fs'
import { expect, test, type Locator } from '@playwright/test'

const catalog: { name: string }[] = JSON.parse(
  readFileSync(new URL('../../data/airports.json', import.meta.url), 'utf8'),
)
const guide = readFileSync(new URL('../../docs/机场推荐/机场订阅客户端与地区.md', import.meta.url), 'utf8')
const providers = [...guide.matchAll(/^### (?:<img\b[^>]*>\s*)?(.+?) \{#(provider-[\w-]+)\}$/gm)]
  .map(([, name, anchor]) => ({ name: name.trim(), anchor: `#${anchor}` }))
const providerAnchors = providers.map(provider => provider.anchor).sort()
const catalogNames = catalog.map(airport => airport.name)
// Some catalog names include a parenthesized alias or extra spaces, e.g. “安迪（AnDy Cloud）”.
function nameKey(name: string) {
  return name.normalize('NFKC').split('(')[0].replace(/\s/g, '').toLowerCase()
}
const catalogKeys = new Set(catalogNames.map(nameKey))
const subscriptionOnly = providers.map(provider => provider.name).filter(name => !catalogKeys.has(nameKey(name))).sort()
const expectedNames = [...catalogNames, ...subscriptionOnly].sort()

async function airportNames(cards: Locator) {
  const names = await cards.locator('.airport-name').allTextContents()
  return names.map(name => name.replace(/\s*↗$/, '').trim())
}

test.describe('首页静态机场目录', () => {
  test.use({ javaScriptEnabled: false })

  test('初始 HTML 包含名录中所有机场，筛选控件可见且禁用', async ({ page }) => {
    await page.goto('/')
    const directory = page.getByRole('region', { name: '全部机场' })
    const cards = directory.locator('#airport-list > li')
    expect(expectedNames.length).toBeGreaterThanOrEqual(40)
    await expect(directory.locator('#airport-list > li:visible')).toHaveCount(expectedNames.length)
    expect((await airportNames(cards)).sort()).toEqual(expectedNames)

    // The subscription guide also contains providers without a standalone review.
    const anchors = await cards.locator('a[href*="#provider-"]').evaluateAll(links =>
      links.map(link => (link as HTMLAnchorElement).hash).sort(),
    )
    expect(anchors).toEqual(providerAnchors)
    for (const control of [directory.getByRole('searchbox'), directory.getByRole('combobox')]) {
      await expect(control).toBeVisible()
      await expect(control).toBeDisabled()
    }
  })
})

test('首页激活后支持按名称搜索、按组筛选和恢复完整列表', async ({ page, colorScheme }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme ?? 'light')
  const directory = page.getByRole('region', { name: '全部机场' })
  const cards = directory.locator('#airport-list > li')
  const search = directory.getByRole('searchbox')
  const group = directory.getByRole('combobox')
  await expect(search).toBeEnabled()
  await expect(group).toBeEnabled()
  await expect(cards).toHaveCount(expectedNames.length)
  const allNames = await airportNames(cards)

  const name = catalogNames[0]
  await search.fill(name)
  await expect(cards).toHaveCount(1)
  expect(await airportNames(cards)).toEqual([name])

  await search.fill('')
  await group.selectOption({ label: '订阅与客户端资料' })
  await expect(cards).toHaveCount(subscriptionOnly.length)
  expect((await airportNames(cards)).sort()).toEqual(subscriptionOnly)

  await group.selectOption('')
  await expect(cards).toHaveCount(allNames.length)
  expect(await airportNames(cards)).toEqual(allNames)
})
