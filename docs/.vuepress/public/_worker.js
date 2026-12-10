// Cloudflare Pages publishes the built gh-pages branch.
const retiredPaths = new Set([
  '/posts/sosoyun-review-2026',
  '/cover-review-soso-2026.jpg',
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
