import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../docs/.vuepress/public/_worker.js'

const request = (file, method = 'GET') => new Request('https://sellvpn.net/sub/' + file, { method })

for (const [source, extension, contentType] of [
  ['clash.yaml', 'yaml', 'text/yaml'],
  ['v2ray.txt', 'txt', 'text/plain'],
]) {
  test(`${source} uses the Beijing date and keeps old URLs on the latest file`, async t => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-31T15:59:59Z') })
    const env = { ASSETS: { async fetch(req) {
      assert.equal(new URL(req.url).pathname, '/sub/' + source)
      return new Response(req.method === 'HEAD' ? null : 'latest', { headers: { 'Content-Type': contentType } })
    } } }
    for (const day of ['2026-12-31', '2027-01-01']) {
      const filename = `sellvpn.net-${day}.${extension}`
      for (const file of [source, `sellvpn.net-2026-12-30.${extension}`, filename]) {
        for (const method of ['GET', 'HEAD']) {
          const res = await worker.fetch(request(file, method), env)
          assert.equal(res.status, 200)
          assert.equal(res.headers.get('Content-Disposition'), `attachment; filename="${filename}"`)
          assert.equal(res.headers.get('Profile-Title'), `sellvpn.net-${day}`)
          assert.equal(res.headers.get('Content-Type'), contentType)
          assert.equal(await res.text(), method === 'GET' ? 'latest' : '')
        }
      }
      t.mock.timers.tick(1000)
    }
  })
}

test('unrelated paths, retired pages and missing files do not become subscriptions', async () => {
  const env = { ASSETS: { fetch: req => new Response(new URL(req.url).pathname, { status: 404 }) } }
  for (const file of ['status.json', 'other.yaml', 'other.txt', 'sellvpn.net-invalid.yaml', 'sellvpn.net-invalid.txt', 'clash.yaml', 'v2ray.txt']) {
    const res = await worker.fetch(request(file), env)
    assert.equal(res.status, 404)
    assert.equal(res.headers.get('Content-Disposition'), null)
    assert.equal(await res.text(), '/sub/' + file)
  }
  assert.equal((await worker.fetch(new Request('https://sellvpn.net/posts/sosoyun-review-2026/'), env)).status, 410)
})
