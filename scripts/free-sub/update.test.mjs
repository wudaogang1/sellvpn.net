import assert from 'node:assert/strict'
import test from 'node:test'
import { parse } from 'yaml'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { generate, parseNode, tcpReachable } from './update.mjs'

const urls = ['https://a.example/list', 'https://b.example/list']
const encode = text => Buffer.from(text).toString('base64')
const auth = encode('aes-256-gcm:test-only-1')
const ss = `ss://${encodeURIComponent(auth)}@1.1.1.1:443`
const ws = 'vless://00000000-0000-4000-8000-000000000001@8.8.8.8:443?type=ws&security=tls&sni=example.org&path=%2Fws'

test('deduplicates sources, decodes escaped padding and replaces external labels', async () => {
  const output = await generate(urls, async () => encode([ss + '#untrusted', ss, ws].join('\n')), async () => true)
  const yaml = parse(output['clash.yaml'])
  const links = Buffer.from(output['v2ray.txt'], 'base64').toString().split('\n')
  assert.equal(JSON.parse(output['status.json']).count, 2)
  assert.equal(links.length, 2)
  assert.equal(yaml.proxies[0].password, 'test-only-1')
  assert.equal(yaml.proxies[1]['ws-opts'].path, '/ws')
  assert.deepEqual(yaml['proxy-groups'][0].proxies, yaml.proxies.map(p => p.name))
  links.forEach((link, i) => {
    const {name, ...proxy} = yaml.proxies[i]
    assert.equal(decodeURIComponent(link.split('#')[1]), name)
    assert.deepEqual(parseNode(link).proxy, proxy)
  })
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
  }, async () => true)
  assert.deepEqual(Object.keys(JSON.parse(result['status.json'])), ['updatedAt', 'count', 'removed'])
  for (const url of urls) assert.ok(!JSON.stringify(result).includes(url))
  await assert.rejects(generate(urls, async () => '<html/>'), /No supported nodes/)
})

test('checks each endpoint once, retries failures and filters both outputs identically', async () => {
  const same = ss.replace(auth.replaceAll('=', '%3D'), encodeURIComponent(encode('aes-256-gcm:another')))
  const attempts = new Map()
  const output = await generate(urls, async () => encode([ss, same, ws].join('\n')), async ({ server }) => {
    attempts.set(server, (attempts.get(server) ?? 0) + 1)
    return server === '1.1.1.1' && attempts.get(server) === 2
  })
  assert.deepEqual([...attempts.values()], [2, 2])
  const { count, removed } = JSON.parse(output['status.json'])
  assert.deepEqual([count, removed], [2, 1])
  const config = parse(output['clash.yaml'])
  assert.deepEqual(config.proxies.map(p => p.server), ['1.1.1.1', '1.1.1.1'])
  const links = Buffer.from(output['v2ray.txt'], 'base64').toString().split('\n')
  assert.deepEqual(links.map(l => parseNode(l).proxy.server), ['1.1.1.1', '1.1.1.1'])
  await assert.rejects(generate(urls, async () => encode(ss), async () => false), /No reachable/)
})

test('TCP probe distinguishes a listening local socket from a closed one', async () => {
  const listener = createServer(socket => socket.end())
  listener.listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const target = { server: '127.0.0.1', port: listener.address().port }
  try {
    assert.equal(await tcpReachable(target), true)
  } finally {
    await new Promise(resolve => listener.close(resolve))
  }
  assert.equal(await tcpReachable(target), false)
})
