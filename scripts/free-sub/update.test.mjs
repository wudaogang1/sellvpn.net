import assert from 'node:assert/strict'
import test from 'node:test'
import { parse } from 'yaml'
import { buildSubscription, generate, parseNode } from './update.mjs'
import { checkNodes, probe, testUrl } from './mihomo.mjs'
import { identifyExit } from './mainland.mjs'

// Fake the controller only. URL parsing, retries, sorting and serialization stay real.
const mockCore = check => ({
  core: async (proxies, run) => run(name => name === 'DIRECT'
    ? { delay: 10 }
    : check(proxies[Number(name.slice('check-'.length))]), 'test'),
})
const passing = mockCore(() => ({ delay: 30 }))

const urls = ['https://a.example/list', 'https://b.example/list']
const encode = text => Buffer.from(text).toString('base64')
const beijingDate = updatedAt => new Date(Date.parse(updatedAt) + 8 * 3_600_000).toISOString().slice(0, 10)
const auth = encode('aes-256-gcm:test-only-1')
const ss = `ss://${encodeURIComponent(auth)}@1.1.1.1:443`
const ws = 'vless://00000000-0000-4000-8000-000000000001@8.8.8.8:443?type=ws&security=tls&sni=example.org&path=%2Fws'

test('deduplicates sources, decodes escaped padding and replaces external labels', async () => {
  const output = await generate(urls, async () => encode([ss + '#untrusted', ss, ws].join('\n')), passing)
  const yaml = parse(output['clash.yaml'])
  const links = Buffer.from(output['v2ray.txt'], 'base64').toString().split('\n')
  assert.equal(JSON.parse(output['status.json']).count, 2)
  assert.equal(links.length, 2)
  assert.equal(yaml.proxies[0].password, 'test-only-1')
  assert.equal(yaml.proxies[1]['ws-opts'].path, '/ws')
  const names = yaml.proxies.map(p => p.name)
  assert.deepEqual(yaml['proxy-groups'][0].proxies, ['自动优选', ...names])
  assert.deepEqual(yaml['proxy-groups'][1].proxies, names)
  links.forEach((link, i) => {
    const {name, ...proxy} = yaml.proxies[i]
    assert.equal(decodeURIComponent(link.split('#')[1]), name)
    assert.deepEqual(parseNode(link).proxy, proxy)
  })
})

test('Clash and V2Ray names change at Beijing midnight, including New Year', () => {
  for (const [updatedAt, date] of [
    ['2026-12-31T15:59:59.999Z', '2026-12-31'],
    ['2026-12-31T16:00:00.000Z', '2027-01-01'],
  ]) {
    const output = buildSubscription([parseNode(ss), parseNode(ws)], [[{ delay: 10 }], [{ delay: 20 }]], updatedAt)
    const config = parse(output['clash.yaml'])
    const links = Buffer.from(output['v2ray.txt'], 'base64').toString().split('\n')
    const names = [`sellvpn.net SS 001 [${date}]`, `sellvpn.net VLESS 002 [${date}]`]
    assert.equal(JSON.parse(output['status.json']).updatedAt, updatedAt)
    assert.deepEqual(config.proxies.map(p => p.name), names)
    assert.deepEqual(links.map(link => decodeURIComponent(link.split('#')[1])), names)
    assert.deepEqual(config['proxy-groups'][0].proxies, ['自动优选', ...names])
    assert.deepEqual(config['proxy-groups'][1].proxies, names)
  }
})

test('GitHub results enable client-side selection without assuming a mainland route', async () => {
  const output = await generate(urls, async () => encode(ss), { ...passing, checkOrigin: 'github' })
  const { updatedAt, ...status } = JSON.parse(output['status.json'])
  assert.ok(Number.isFinite(Date.parse(updatedAt)))
  assert.deepEqual(status, {
    method: 'mihomo-https', checkOrigin: 'github', autoSelect: true, count: 1, removed: 0,
  })
  const config = parse(output['clash.yaml'])
  const [manual, auto] = config['proxy-groups']
  const name = `sellvpn.net SS 001 [${beijingDate(updatedAt)}]`
  assert.deepEqual(config.rules, ['MATCH,SellVPN'])
  assert.deepEqual(manual, { name: 'SellVPN', type: 'select', proxies: ['自动优选', name] })
  assert.deepEqual(auto, {
    name: '自动优选', type: 'url-test', proxies: [name],
    url: testUrl, 'expected-status': '200', timeout: 6000, interval: 21600,
    tolerance: 100, 'max-failed-times': 3, lazy: true,
  })
  assert.equal(config['allow-lan'], false)
  assert.equal(config['external-controller'], undefined)
  assert.equal(config['interface-name'], undefined)
  assert.equal(Buffer.from(output['v2ray.txt'], 'base64').toString().split('\n').length, 1)
})

test('rejects private, reserved, malformed and unsupported settings', () => {
  for (const addr of ['0.0.0.0','127.0.0.1','10.0.0.1','169.254.169.254','192.168.0.1','172.18.1.1','100.64.0.1','[::1]','localhost','224.0.0.1']) {
    assert.equal(parseNode(ss.replace('1.1.1.1', addr)), undefined)
  }
  for (const line of [ss + '?plugin=xyz', ss + '000', 'ss://%', ws + '&allowInsecure=1', ws + '&path=bad', ws + '&host=%0d%0a', 'file:///etc/passwd']) {
    assert.equal(parseNode(line), undefined)
  }
})

test('keeps a working source but fails closed when every input is unusable', async () => {
  const result = await generate(urls, async url => {
    if (url === urls[0]) throw Error('timeout')
    return encode(ss)
  }, passing)
  assert.deepEqual(Object.keys(JSON.parse(result['status.json'])), ['updatedAt', 'method', 'checkOrigin', 'autoSelect', 'count', 'removed'])
  for (const url of urls) assert.ok(!JSON.stringify(result).includes(url))
  await assert.rejects(generate(urls, async () => '<html/>'), /No supported nodes/)
})

test('independently checks configurations on one endpoint and sorts both formats by delay', async () => {
  const same = ss.replace(auth.replaceAll('=', '%3D'), encodeURIComponent(encode('aes-256-gcm:another')))
  const attempts = new Map()
  const output = await generate(urls, async () => encode([ss, same, ws].join('\n')), mockCore(proxy => {
    const id = proxy.password || proxy.uuid
    attempts.set(id, (attempts.get(id) ?? 0) + 1)
    if (proxy.type === 'vless') return { delay: 123 }
    if (proxy.password === 'another' || attempts.get(id) === 1) return { error: 'timeout' }
    return { delay: 409 }
  }))
  assert.deepEqual([...attempts.values()], [2, 2, 1])
  const { count, removed, method, checkOrigin, updatedAt } = JSON.parse(output['status.json'])
  assert.deepEqual([count, removed, method, checkOrigin], [2, 1, 'mihomo-https', 'local'])
  const config = parse(output['clash.yaml'])
  const date = beijingDate(updatedAt)
  assert.deepEqual(config.proxies.map(p => p.name), [`sellvpn.net VLESS 003 [${date}]`, `sellvpn.net SS 001 [${date}]`])
  const links = Buffer.from(output['v2ray.txt'], 'base64').toString().split('\n')
  assert.deepEqual(links.map(l => parseNode(l).proxy), config.proxies.map(({ name, ...proxy }) => proxy))
  const names = links.map(l => decodeURIComponent(l.split('#')[1]))
  assert.deepEqual(config['proxy-groups'][0].proxies, ['自动优选', ...names])
  assert.deepEqual(config['proxy-groups'][1].proxies, names)
})

test('fails closed on bad control, failed controller or zero successful proxies', async () => {
  await assert.rejects(generate(urls, async () => encode(ss), mockCore(() => ({ error: 'timeout' }))), /No reachable/)
  await assert.rejects(checkNodes([{}], {
    core: (_, run) => run(() => ({ error: 'request' }), 'test', () => '中国联通'),
  }), /control failed/)
  await assert.rejects(checkNodes([{}], mockCore(() => { throw Error('core crashed') })), /core crashed/)
  let controls = 0
  await assert.rejects(checkNodes([{}], {
    core: (_, run) => run(name => name === 'DIRECT' && ++controls > 1 ? { error: 'http' } : { delay: 80 },
      'test', () => '中国联通'),
  }), /control failed/)
  await assert.rejects(checkNodes(Array(2001).fill({})), /configuration count/)
})

test('confirms two matching mainland ISP observations without publishing the IP', () => {
  const trace = 'ip=1.2.3.4\nloc=CN\nwarp=off\n'
  const isp = '当前 IP：1.2.3.4 来自于：中国 联通'
  assert.deepEqual(identifyExit(trace, isp), { address: '1.2.3.4', carrier: '中国联通' })
  for (const wrong of ['中国 香港 联通', '中国 台湾 电信', '海外 移动', '中国 未知']) {
    assert.throws(() => identifyExit(trace, '1.2.3.4 ' + wrong), /Cannot confirm/)
  }
  for (const wrong of [trace.replace('CN', 'SG'), trace.replace('off', 'on'), trace.replace('1.2', '1.3'), '']) {
    assert.throws(() => identifyExit(wrong, isp), /Cannot confirm/)
  }
})

test('checks egress for every refresh, aborts before testing on failure and discards changes on drift', async () => {
  const events = []
  const runUpdate = exits => generate(urls, async () => encode(ss), {
    core: (_, run) => run(name => {
      events.push(name)
      return { delay: 20 }
    }, 'test', () => {
      events.push('exit')
      return exits.shift()
    }),
  })
  await assert.rejects(runUpdate([]), /Missing mainland/)
  assert.deepEqual(events.splice(0), ['exit'])
  await assert.rejects(runUpdate(['中国电信', '中国联通']), /exit changed/)
  assert.deepEqual(events.splice(0), ['exit', 'DIRECT', 'check-0', 'DIRECT', 'exit'])
  for (let i = 0; i < 2; i++) {
    const result = await runUpdate(['中国联通', '中国联通'])
    assert.equal(JSON.parse(result['status.json']).count, 1)
    assert.deepEqual(events.splice(0), ['exit', 'DIRECT', 'check-0', 'DIRECT', 'exit'])
  }
})

test('requires the expected HTTP response in addition to a positive delay', async () => {
  const api = alive => async path => {
    if (path.includes('/delay?')) {
      const query = new URL(path, 'http://localhost').searchParams
      assert.equal(query.get('expected'), '200')
      assert.equal(query.get('url'), testUrl)
      assert.equal(query.get('timeout'), '6000')
      return { status: 200, data: { delay: 90 } }
    }
    return { status: 200, data: { extra: { [testUrl]: { alive, history: [{ delay: alive ? 90 : 0 }] } } } }
  }
  assert.deepEqual(await probe(api(true), 'check-0'), { delay: 90 })
  assert.deepEqual(await probe(api(false), 'check-0'), { error: 'http' })
  assert.deepEqual(await probe(() => ({ status: 504 }), 'check-0'), { error: 'timeout' })
  assert.deepEqual(await probe(() => ({ status: 503 }), 'check-0'), { error: 'request' })
  await assert.rejects(probe(() => ({ status: 200, data: { delay: 90 } }), 'check-0'), /per-URL status/)
  await assert.rejects(probe(() => ({ status: 404 }), 'check-0'), /Unexpected/)
})
