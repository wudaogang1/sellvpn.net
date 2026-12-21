import { expect, test } from '@playwright/test'

test('用品牌名加“机场”能在套餐表和机场名录查到同一家服务商', async ({ page }) => {
  await page.goto('/posts/vpn-airport-ranking-2026/#plans')
  const names = page.locator('#plan-results .pe-provider strong')
  await expect(names).toHaveCount(25)
  const providers = await names.evaluateAll(labels => labels.map(label => ({
    name: label.textContent!.trim(),
    id: label.closest('details')!.dataset.id!,
  })))

  // 同一品牌在机场名录可能附带别名或空格，按名录 ID 核对两页的搜索结果。
  async function verifySearch(input: string, rows: string) {
    const search = page.getByRole('searchbox', { name: input })
    await expect(search).toBeEnabled()
    for (const { name, id } of providers) {
      await search.fill(name + '机场')
      await expect(page.locator(`${rows}[data-id="${id}"]`), name).toBeVisible()
    }
    await search.fill('ＸｘＹＵＮ　机场')
    await expect(page.locator(rows)).toHaveCount(1)
    await expect(page.locator(rows)).toHaveAttribute('data-id', 'xxyun')
  }

  await verifySearch('搜索服务商', '#plan-results > details')
  await page.goto('/airports/')
  await verifySearch('搜索机场名称或别名', '#airport-list > li')
})
