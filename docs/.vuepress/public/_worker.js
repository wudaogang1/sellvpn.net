// Cloudflare Pages publishes the built gh-pages branch.
const retiredPaths = new Set([
  '/posts/sosoyun-review-2026',
  '/posts/sosoyun-review-2026/index.html',
  '/cover-review-soso-2026.jpg',
  '/images/airport-logos/yifanyun.webp',
  // These two bundles from the previous release still served deleted material.
  '/assets/app-BZVb6Z8u.js',
  '/assets/chunk-CDFQqM_c.js',
])

const subscriptions = { yaml: '/sub/clash.yaml', txt: '/sub/v2ray.txt' }

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    // Every dated address is a live subscription, including previously imported URLs.
    const dated = /^\/sub\/sellvpn\.net-\d{4}-\d{2}-\d{2}\.(yaml|txt)$/.exec(url.pathname)
    const extension = dated?.[1] ?? Object.keys(subscriptions).find(ext => subscriptions[ext] === url.pathname)
    if (extension && ['GET', 'HEAD'].includes(request.method)) {
      url.pathname = subscriptions[extension]
      const asset = await env.ASSETS.fetch(new Request(url, request))
      if (!asset.ok && asset.status !== 304) return asset
      const response = new Response(asset.body, asset)
      const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(Date.now())
      const title = `sellvpn.net-${date}`
      response.headers.set('Content-Disposition', `attachment; filename="${title}.${extension}"`)
      response.headers.set('Profile-Title', title)
      response.headers.set('Cache-Control', 'no-cache, must-revalidate')
      return response
    }
    const path = url.pathname.replace(/\/$/, '')
    if (retiredPaths.has(path)) {
      return new Response(null, { status: 410, headers: { 'Cache-Control': 'no-store' } })
    }
    return env.ASSETS.fetch(request)
  },
}
