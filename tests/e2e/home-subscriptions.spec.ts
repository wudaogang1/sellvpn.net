import { expect, test } from '@playwright/test'

test('机场名录按订阅记录和资料类型组合查找，重置后可从快捷入口查看通用订阅套餐', async ({ page }) => {
  await page.goto('/airports/')
  const directory = page.getByRole('region', { name: '全部机场' })
  const cards = directory.locator('#airport-list > li')
  const filters = directory.getByRole('radiogroup', { name: '通用订阅' })
  const search = directory.getByRole('searchbox')
  const group = directory.getByRole('combobox')
  await expect(cards).toHaveCount(40)
  for (const [name, count] of [['支持', 21], ['有条件', 3], ['受限', 6], ['待核实', 10]] as const) {
    await filters.getByRole('radio', { name, exact: true }).check()
    await expect(cards).toHaveCount(count)
  }

  // 两家仅有订阅资料的机场中，隐形人待核实，灵猫受限。
  await group.selectOption({ label: '订阅与客户端资料' })
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('隐形人')
  await search.fill('灵猫')
  await expect(directory.getByText('没有找到匹配的机场')).toBeVisible()
  await filters.getByRole('radio', { name: '受限' }).check()
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('灵猫')
  await directory.getByRole('button', { name: '重置' }).click()
  await expect(search).toHaveValue('')
  await expect(group).toHaveValue('')
  await expect(filters.getByRole('radio', { name: '全部' })).toBeChecked()
  await expect(cards).toHaveCount(40)

  const shortcut = page.getByRole('navigation', { name: '按需求对比套餐' })
    .getByRole('link', { name: '通用订阅' })
  const target = '/posts/vpn-airport-ranking-2026/?client=supported#plans'
  await expect(shortcut).toHaveAttribute('href', target)
  await shortcut.click()
  await expect(page).toHaveURL(target)
  await expect(page.locator('#pe-client')).toHaveValue('supported')
  await expect(page.locator('#plan-results > details')).toHaveCount(9)
  await expect(page.locator('#plan-results .pe-provider .pe-note')).toHaveText(Array(9).fill('有通用订阅记录'))
})
