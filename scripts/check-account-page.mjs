// Observe only requests made by the public page. Never fill or submit a form.
export async function checkAccountPage(browser, airport, timeoutMs = 32_000) {
  const context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block' })
  const deadline = Date.now() + timeoutMs
  let page = await context.newPage()
  let configStatus = null
  let navigationError = null
  const isConfig = request => ['xhr', 'fetch'].includes(request.resourceType())
    && /\/comm\/config\/?$/.test(new URL(request.url()).pathname)
  context.on('response', response => {
    const request = response.request()
    const status = response.status()
    if (isConfig(request) && (status < 300 || status >= 400)) {
      // Some panels try multiple configuration sources until one succeeds.
      if (configStatus === null || configStatus >= 400 || configStatus === 0) configStatus = status
    }
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      navigationError = status >= 400 ? 'HTTP ' + status : null
    }
  })
  context.on('requestfailed', request => {
    if (isConfig(request)) configStatus ??= 0
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      const error = request.failure()?.errorText
      if (error !== 'net::ERR_ABORTED') navigationError = error === 'net::ERR_EMPTY_RESPONSE' ? 'EMPTY' : 'NETWORK'
    }
  })
  try {
    await page.goto(airport.entryUrl, { waitUntil: 'domcontentloaded', timeout: Math.min(timeoutMs, 15000) })
    if (airport.id === 'guangnianti') {
      // This route selector requires an explicit visit after it finds a destination.
      const visit = page.getByText('访问', { exact: true }).first()
      if (await visit.waitFor({ timeout: 7000 }).then(() => true, () => false)) {
        await visit.click({ timeout: 5000, noWaitAfter: true })
      }
    }
    let continued = false
    let visibleSince = null
    while (Date.now() < deadline) {
      page = context.pages().at(-1) ?? page
      if (airport.id === 'guangnianti' && !continued && !navigationError) {
        const proceed = page.getByText('继续', { exact: true }).first()
        if (await proceed.isVisible() && await page.getByText('为了您的安全和更好的体验', { exact: false }).count()) {
          continued = true
          await proceed.click({ timeout: 3000, noWaitAfter: true })
          continue
        }
      }
      const visible = await page.locator('input[type=password]:visible').first().isVisible().catch(() => false)
      visibleSince = visible ? visibleSince ?? Date.now() : null
      if (visibleSince && Date.now() - visibleSince >= 3500) break
      if (navigationError) break
      await page.waitForTimeout(300)
    }
    const formVisible = await page.locator('input[type=password]:visible').first().isVisible().catch(() => false)
    return { formVisible, configStatus, navigationError }
  } catch (error) {
    if (!browser.isConnected()) throw error
    return { formVisible: false, configStatus, navigationError: navigationError ?? (error.name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK') }
  } finally {
    await context.close()
  }
}
