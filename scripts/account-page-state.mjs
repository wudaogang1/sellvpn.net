export function pageState(page) {
  if (!page) return 'unknown'
  if (page.navigationError || page.configStatus === 0 || page.configStatus >= 400) return 'error'
  return page.formVisible && page.configStatus >= 200 && page.configStatus < 300 ? 'ready' : 'unknown'
}
