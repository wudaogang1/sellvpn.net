import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../docs/.vuepress/public/_worker.js'

const request = (file, method = 'GET') => new Request('https://sellvpn.net/sub/' + file, { method })

test('Clash downloads use the Beijing date and keep old URLs on the latest file', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-31T15:59:59Z') })
  const env = { ASSETS: { async fetch(req) {
    assert.equal(new URL(req.url).pathname, '/sub/clash.yaml')
    return new Response(req.method === 'HEAD' ? null : 'latest', { headers: { 'Content-Type': 'text/yaml' } })
  } } }
  for (const day of ['2026-12-31', '2027-01-01']) {
    for (const file of ['clash.yaml', 'sellvpn.net-2026-12-30.yaml', `sellvpn.net-${day}.yaml`]) {
      const res = await worker.fetch(request(file), env)
      assert.equal(res.status, 200)
      assert.equal(res.headers.get('Content-Disposition'), `attachment; filename="sellvpn.net-${day}.yaml"`)
      assert.equal(res.headers.get('Profile-Title'), `sellvpn.net-${day}`)
      assert.equal(res.headers.get('Content-Type'), 'text/yaml')
      assert.equal(await res.text(), 'latest')
    }
    t.mock.timers.tick(1000)
  }
  const head = await worker.fetch(request('clash.yaml', 'HEAD'), env)
  assert.equal(head.body, null)
  assert.equal(head.headers.get('Profile-Title'), 'sellvpn.net-2027-01-01')
})

test('unrelated paths, retired pages and missing files do not become Clash downloads', async () => {
  const env = { ASSETS: { fetch: req => new Response(new URL(req.url).pathname, { status: 404 }) } }
  for (const file of ['v2ray.txt', 'status.json', 'other.yaml', 'sellvpn.net-invalid.yaml', 'clash.yaml']) {
    const res = await worker.fetch(request(file), env)
    assert.equal(res.status, 404)
    assert.equal(res.headers.get('Content-Disposition'), null)
    assert.equal(await res.text(), '/sub/' + file)
  }
  assert.equal((await worker.fetch(new Request('https://sellvpn.net/posts/sosoyun-review-2026/'), env)).status, 410)
})
