import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { stringify } from 'yaml'
import { checkNodes, testUrl, timeoutMs } from './mihomo.mjs'
import { publicAddress, providers } from './mainland.mjs'
import { homedir } from 'node:os'
import { join } from 'node:path'

// Use the same Beijing calendar day as the subscription page, in YYYY-MM-DD format.
const subscriptionDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' })

async function configuredUrls() {
  const config = process.env.SELLVPN_SUB_URLS ??
    await readFile(join(homedir(), '.config/sellvpn/subscriptions.txt'), 'utf8').catch(() => '')
  const urls = config.trim().split(/\s+/)
  if (!urls.every(value => URL.canParse(value) && new URL(value).protocol === 'https:')) {
    throw Error('Configure SELLVPN_SUB_URLS with HTTPS URLs, one per line.')
  }
  return [...new Set(urls)]
}

// Only accept literal public IPv4 endpoints. Never import upstream rules, DNS,
// scripts, providers, labels or client settings.
export function parseNode(line) {
  if (line.length > 2048 || !/^(ss|vless):\/\//.test(line) || !URL.canParse(line)) return
  const url = new URL(line)
  const { hostname: server, username, searchParams: params } = url
  const port = Number(url.port)
  if (!publicAddress(server) || !port || url.password || !['','/'].includes(url.pathname)) return
  if (url.protocol === 'ss:') {
    const encoded = username.replace(/%3d/gi, '=').replace(/%2b/gi, '+').replace(/%2f/gi, '/')
    if (url.search || !/^[\w+/-]+={0,2}$/.test(encoded)) return
    const auth = Buffer.from(encoded, 'base64')
    if (auth.toString('base64url') !== encoded.replace(/=+$/, '').replaceAll('+','-').replaceAll('/','_')) return
    const match = /^(aes-(?:128|192|256)-gcm|chacha20-ietf-poly1305):([!-~]{1,256})$/.exec(auth.toString())
    if (!match) return
    return { proxy: { type: 'ss', server, port, cipher: match[1], password: match[2] },
      uri: `ss://${auth.toString('base64url')}@${server}:${port}` }
  }
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(username)) return
  const allowed = ['type','security','sni','host','path','encryption','allowInsecure','fp']
  if ([...params.keys()].some(k => !allowed.includes(k) || params.getAll(k).length !== 1)) return
  const { type, security, sni, host = sni, path = '/', encryption = 'none', allowInsecure = '0', fp } = Object.fromEntries(params)
  if (type !== 'ws' || security !== 'tls' || encryption !== 'none' || !['0','false'].includes(allowInsecure)) return
  if (![sni,host].every(v => v && /^[a-z0-9.-]{1,253}$/i.test(v)) || !/^\/[!-~]{0,512}$/.test(path)) return
  if (fp && !['chrome','firefox','safari','ios','android','edge'].includes(fp)) return
  const proxy = { type: 'vless', server, port, uuid: username, network: 'ws', tls: true,
    servername: sni, 'ws-opts': { path, headers: { Host: host } } }
  if (fp) proxy['client-fingerprint'] = fp
  params.sort()
  return { proxy, uri: `vless://${username}@${server}:${port}?${params}` }
}

async function download(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw Error('HTTP ' + response.status)
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 4_000_000) throw Error('Source too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString()
}

export async function generate(urls, read = download, options) {
  const sources = await Promise.allSettled(urls.map(async url => {
    const body = (await read(url).catch(() => read(url))).replace(/\s/g, '')
    if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(body)) throw Error('Invalid subscription')
    return Buffer.from(body, 'base64').toString().split(/\r?\n/).map(parseNode).filter(Boolean)
  }))
  const nodes = new Map()
  for (const result of sources) {
    const list = result.status === 'fulfilled' ? result.value : []
    for (const node of list) nodes.set(JSON.stringify(node.proxy), node)
  }
  if (!nodes.size) throw Error('No supported nodes. Keeping previous subscription.')
  const list = [...nodes.values()]
  const { results, carrier } = await checkNodes(list.map(node => node.proxy), options)
  return buildSubscription(list, results, new Date().toISOString(), { carrier, checkOrigin: options?.checkOrigin })
}

export function clashGroups(names) {
  const auto = '自动优选'
  return [
    { name: 'SellVPN', type: 'select', proxies: [auto, ...names] },
    {
      name: auto, type: 'url-test', proxies: [...names], url: testUrl,
      interval: 21600, timeout: timeoutMs, tolerance: 100, lazy: true,
      'expected-status': '200', 'max-failed-times': 3,
    },
  ]
}

export function buildSubscription(nodes, results, updatedAt, { carrier, checkOrigin = 'local' } = {}) {
  if (!['github', 'local'].includes(checkOrigin)) throw Error('Unexpected check origin')
  if (carrier !== undefined && (!providers.includes(carrier) || checkOrigin !== 'local')) {
    throw Error('Invalid mainland check metadata')
  }
  if (nodes.length !== results.length) throw Error('Incomplete Mihomo results')
  const reachable = nodes.map((node, index) => ({
    ...node, index, delay: results[index].at(-1)?.delay,
  })).filter(({ delay }) => Number.isInteger(delay) && delay > 0)
    .sort((a, b) => a.delay - b.delay)
  if (!reachable.length) throw Error('No reachable nodes. Keeping previous subscription.')
  const date = subscriptionDate.format(new Date(updatedAt))
  const proxies = [], links = []
  // Keep the original number when moving faster nodes to the top of the list.
  for (const { proxy, uri, index } of reachable) {
    const name = `sellvpn.net ${proxy.type.toUpperCase()} ${String(index + 1).padStart(3, '0')} [${date}]`
    proxies.push({ name, ...proxy })
    links.push(uri + '#' + encodeURIComponent(name))
  }
  const clash = stringify({ mode: 'rule', 'allow-lan': false, proxies,
    'proxy-groups': clashGroups(proxies.map(p => p.name)),
    rules: ['MATCH,SellVPN'] }, { lineWidth: 0 })
  const status = {
    updatedAt, method: carrier ? 'mihomo-cn-https' : 'mihomo-https', checkOrigin, autoSelect: true, carrier,
    count: reachable.length, removed: nodes.length - reachable.length,
  }
  return { 'clash.yaml': clash, 'v2ray.txt': Buffer.from(links.join('\n')).toString('base64'),
    'status.json': JSON.stringify(status, null, 2) + '\n' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const checkOrigin = process.env.GITHUB_ACTIONS === 'true' ? 'github' : 'local'
  const files = await generate(await configuredUrls(), download, { checkOrigin })
  const dir = new URL('../../docs/.vuepress/public/sub/', import.meta.url)
  await mkdir(dir, { recursive: true })
  for (const [file, body] of Object.entries(files)) await writeFile(new URL(file, dir), body)
  console.log(files['status.json'])
}
