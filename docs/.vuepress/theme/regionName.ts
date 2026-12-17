// Cloudflare trace reports an ISO region, not a city or the proxy server's address.
let regions: Intl.DisplayNames | undefined

export function regionName(code?: string) {
  if (!code || !/^[A-Z]{2}$/.test(code) || code === 'XX' || code === 'ZZ') return '未知地区'
  try {
    regions ??= new Intl.DisplayNames(['zh-CN'], { type: 'region' })
    return regions.of(code) || code
  } catch {
    return code
  }
}
