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

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname.replace(/\/$/, '')
    if (retiredPaths.has(path)) {
      return new Response(null, { status: 410, headers: { 'Cache-Control': 'no-store' } })
    }
    return env.ASSETS.fetch(request)
  },
}
