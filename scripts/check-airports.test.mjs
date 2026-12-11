import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { checkAirport, publishRun, runMonitor } from './check-airports.mjs'

const airport = {
  id: 'sample', name: '样本', entryUrl: 'https://example.test/#/register?invite=sample',
  reviewPath: '/reviews/sample/', addedAt: '2026-12-01',
}
function temporaryDirectory(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sellvpn-monitor-test-'))
  t.after(() => fs.rmSync(dir, { force: true, recursive: true }))
  return dir
}

test('follows web redirects, retries a temporary failure once and measures an IP entry', async t => {
  const requests = []
  let attempts = 0
  const server = http.createServer((req, res) => {
    requests.push(req.url)
    if (req.url === '/entry?ref=sample') res.writeHead(302, { Location: '/result' })
    else res.writeHead(++attempts === 1 ? 503 : 200)
    res.end('ok')
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const base = `http://127.0.0.1:${server.address().port}`
  const result = await checkAirport({ ...airport, entryUrl: base + '/entry?ref=sample#register' })
  assert.deepEqual(requests, ['/entry?ref=sample', '/result', '/entry?ref=sample', '/result'])
  assert.equal(result.httpStatus, 200)
  assert.equal(result.finalUrl, base + '/result')
  assert.equal(result.available, true)
  assert.equal(result.tlsValid, null)
  assert.equal(result.isIpEntry, true)
  assert.equal(result.attempts, 2)
  assert.ok(Number.isInteger(result.latencyMs))
  assert.match(result.checkedAt, /Z$/)
})

test('distinguishes certificate validation, DNS failure, and HTTP rejection after TLS', async () => {
  function failedFetch(code) {
    return async () => { throw new TypeError('fetch failed', { cause: Object.assign(new Error(), { code }) }) }
  }
  const cert = await checkAirport(airport, { fetchImpl: failedFetch('ERR_TLS_CERT_ALTNAME_INVALID') })
  assert.equal(cert.error, 'ERR_TLS_CERT_ALTNAME_INVALID')
  assert.equal(cert.tlsValid, false)
  assert.equal(cert.httpStatus, null)
  assert.equal(cert.available, false)
  assert.equal(cert.attempts, 1)

  const dns = await checkAirport(airport, { fetchImpl: failedFetch('ENOTFOUND') })
  assert.equal(dns.error, 'ENOTFOUND')
  assert.equal(dns.tlsValid, null)
  assert.equal(dns.attempts, 2)
  const rejected = await checkAirport(airport, { fetchImpl: () => new Response(null, { status: 403 }) })
  assert.equal(rejected.httpStatus, 403)
  assert.equal(rejected.tlsValid, true)
  assert.equal(rejected.available, false)
  assert.equal(rejected.attempts, 1)
})

test('times out before response headers and stops after the one retry', async t => {
  const server = http.createServer(() => {})
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => { server.closeAllConnections(); server.close() })
  const result = await checkAirport({
    ...airport, entryUrl: `http://127.0.0.1:${server.address().port}`,
  }, { timeoutMs: 50 })
  assert.equal(result.error, 'TIMEOUT')
  assert.equal(result.attempts, 2)
  assert.equal(result.available, false)
  assert.equal(result.tlsValid, null)
})

test('archives twice daily in UTC, reports transitions and rebuilds a rolling 30-day window', t => {
  const archive = temporaryDirectory(t)
  const catalog = [airport, { ...airport, id: 'not-yet-checked' }]
  function publish(checkedAt, available) {
    const snapshot = {
      checkedAt, source: 'local', runId: checkedAt, results: [{ id: airport.id, name: airport.name, checkedAt, available }],
    }
    publishRun(archive, catalog, snapshot)
  }
  const json = file => JSON.parse(fs.readFileSync(path.join(archive, file), 'utf8'))
  publish('2026-11-10T14:00:00.000Z', false)
  publish('2026-12-09T02:00:00.000Z', true)
  publish('2026-12-09T14:00:00.000Z', true)
  publish('2026-12-10T02:00:00.000Z', false)
  publish('2026-12-10T14:00:00.000Z', true)
  publish('2026-12-10T14:00:00.000Z', true)
  assert.equal(json('2026-12-09.json').length, 2)
  assert.equal(json('2026-12-10.json').length, 2)
  assert.equal(json('latest.json').checkedAt, '2026-12-10T14:00:00.000Z')
  assert.deepEqual(json('changelog.json').map(event => event.available), [true, false, true])
  assert.deepEqual(json('summary-30d.json').results, [
    { id: 'sample', checks: 4, availableChecks: 3, availabilityPct: 75 },
    { id: 'not-yet-checked', checks: 0, availableChecks: 0, availabilityPct: null },
  ])
})

test('a rerun repairs derived files and does not probe or append another sample', async t => {
  const directory = temporaryDirectory(t)
  fs.writeFileSync(path.join(directory, 'airports.json'), JSON.stringify([airport]))
  const options = { directory, source: 'github-actions', runId: '123456' }
  await runMonitor({ ...options, fetchImpl: () => new Response(null, { status: 200 }) })
  const archive = path.join(directory, 'airport-status')
  const before = new Map(fs.readdirSync(archive).map(file => [file, fs.readFileSync(path.join(archive, file), 'utf8')]))
  fs.unlinkSync(path.join(archive, 'summary-30d.json'))
  let requests = 0
  await runMonitor({ ...options, fetchImpl: () => { requests++; throw new Error('unexpected request') } })
  assert.equal(requests, 0)
  for (const [file, content] of before) assert.equal(fs.readFileSync(path.join(archive, file), 'utf8'), content)
})
