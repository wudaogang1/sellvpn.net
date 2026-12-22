import { execFile } from 'node:child_process'
import { Resolver } from 'node:dns/promises'
import { createServer, isIPv4 } from 'node:net'
import { networkInterfaces } from 'node:os'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const traceHost = 'sellvpn.net'
const ispHost = 'myip.ipip.net'
export const providers = ['中国联通', '中国电信', '中国移动', '中国广电']

export function publicAddress(host) {
  if (!isIPv4(host)) return false
  const [a,b,c] = host.split('.').map(Number)
  return a > 0 && a < 224 && ![10,127].includes(a)
    && !(a === 100 && b >= 64 && b <= 127)
    && !(a === 169 && b === 254)
    && !(a === 172 && b >= 16 && b <= 31)
    && !(a === 192 && (b === 168 || (b === 0 && [0,2].includes(c)) || (b === 88 && c === 99)))
    && !(a === 198 && ([18,19].includes(b) || (b === 51 && c === 100)))
    && !(a === 203 && b === 0 && c === 113)
}

// Discard both IP lookups after the run. Never include response bodies in logs.
export function identifyExit(trace, isp) {
  const fields = new URLSearchParams(trace.trim().split(/\r?\n/).join('&'))
  const address = fields.get('ip')
  const peer = isp.match(/\b(?:\d+\.){3}\d+\b/)?.[0]
  const carrier = providers.find(name => isp.includes(name.slice(2)))
  if (fields.get('loc') !== 'CN' || fields.get('warp') !== 'off' ||
      !publicAddress(address) || address !== peer || !isp.includes('中国') ||
      /香港|澳门|台湾/.test(isp) || !carrier) {
    throw Error('Cannot confirm mainland ISP exit. Keeping previous subscription.')
  }
  return { address, carrier }
}

async function localPort() {
  const server = createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  await new Promise(resolve => server.close(resolve))
  return port
}

async function readExit(route) {
  async function get(url) {
    const { stdout } = await exec('curl', [
      '-q', '-4', '--silent', '--fail', '--max-time', '10', '--max-filesize', '16384',
      ...route, url,
    ], { env: { PATH: process.env.PATH }, timeout: 12000, maxBuffer: 16384 })
    return stdout
  }
  try {
    const [trace, isp] = await Promise.all([
      get('https://' + traceHost + '/cdn-cgi/trace'),
      get('https://' + ispHost + '/'),
    ])
    return identifyExit(trace, isp)
  } catch {
    throw Error('Mainland exit check failed. Keeping previous subscription.')
  }
}

// Use the physical adapter's resolver in this process only. A VPN's system
// resolver can synthesize fake addresses which do not work outside its tunnel.
export async function mainlandRoute() {
  // Direct checks disclose this route's public IP. Choose it explicitly.
  const nic = process.env.SELLVPN_INTERFACE || ''
  if (!/^(en|eth|wl)[a-z0-9.-]*\d[a-z0-9.-]*$/i.test(nic)) {
    throw Error('No physical interface for subscription checks. Set SELLVPN_INTERFACE.')
  }
  const local = networkInterfaces()[nic]?.find(item => item.family === 'IPv4' && !item.internal)
  if (!local) throw Error('Selected physical interface has no IPv4 address')
  let dns = process.env.SELLVPN_DNS
  if (!dns && process.platform === 'darwin') {
    const { stdout } = await exec('/usr/sbin/ipconfig', ['getoption', nic, 'domain_name_server'])
    dns = stdout.trim().split(/\s+/)[0]
  }
  if (!isIPv4(dns)) throw Error('No physical interface resolver. Set SELLVPN_DNS.')
  const resolver = new Resolver({ timeout: 3000, tries: 2 })
  resolver.setLocalAddress(local.address)
  resolver.setServers([dns])
  const hosts = {}
  const route = ['--noproxy', '*', '--interface', nic]
  for (const host of [traceHost, ispHost]) {
    const [address] = await resolver.resolve4(host)
    if (!publicAddress(address)) throw Error('Unexpected DNS response for exit check')
    hosts[host] = address
    route.push('--resolve', host + ':443:' + address)
  }
  const physical = await readExit(route)
  const port = await localPort()
  return {
    nic,
    config: {
      'interface-name': nic, ipv6: false, hosts,
      port, 'bind-address': '127.0.0.1', 'allow-lan': false,
      rules: [`DOMAIN,${traceHost},DIRECT`, `DOMAIN,${ispHost},DIRECT`, 'MATCH,REJECT'],
    },
    async verify() {
      const exit = await readExit(['--proxy', 'http://127.0.0.1:' + port])
      if (exit.address !== physical.address || exit.carrier !== physical.carrier) {
        throw Error('Mihomo egress differs from the verified physical connection.')
      }
      return exit.carrier
    },
  }
}
