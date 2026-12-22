import { spawn } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { get } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { mainlandRoute } from './mainland.mjs'

// A small public asset on our own site. No cookies, logins or user traffic.
export const testUrl = 'https://sellvpn.net/sellvpn-logo.svg'
export const timeoutMs = 6000
const concurrency = 8

function request(socketPath, path) {
  return new Promise((resolve, reject) => {
    const req = get({ socketPath, path, agent: false, signal: AbortSignal.timeout(timeoutMs + 2500) }, res => {
      let body = ''
      res.setEncoding('utf8')
      res.on('data', chunk => { body += chunk })
      res.on('error', reject)
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(body) }) }
        catch { reject(Error('Invalid response from local Mihomo')) }
      })
    })
    req.on('error', reject)
  })
}

export async function probe(api, name) {
  const path = '/proxies/' + encodeURIComponent(name)
  const query = new URLSearchParams({ url: testUrl, timeout: String(timeoutMs), expected: '200' })
  const { status, data } = await api(path + '/delay?' + query)
  if (status === 504) return { error: 'timeout' }
  if (status === 503) return { error: 'request' }
  if (status !== 200 || !Number.isInteger(data.delay) || data.delay < 1) {
    throw Error('Unexpected Mihomo delay response')
  }
  // The delay endpoint alone can return a positive value even for HTTP errors.
  const state = await api(path)
  const check = state.data?.extra?.[testUrl]
  const last = check?.history?.at(-1)
  if (state.status !== 200 || !last || typeof check.alive !== 'boolean') {
    throw Error('Mihomo does not report per-URL status')
  }
  if (!check.alive) return { error: 'http' }
  if (last.delay !== data.delay) throw Error('Mihomo returned inconsistent results')
  return { delay: data.delay }
}

// Only pass proxies reconstructed by parseNode. Never load an upstream config.
export async function withMihomo(proxies, run) {
  // The hosted refresh uses its own network. Only the separate, opt-in local
  // comparison can bind a physical interface or query the mainland ISP.
  const route = process.env.GITHUB_ACTIONS !== 'true' && process.env.SELLVPN_INTERFACE
    ? await mainlandRoute() : null
  const dir = await mkdtemp(join(tmpdir(), 'sellvpn-'))
  const socket = join(dir, 'api.sock')
  const config = join(dir, 'config.yaml')
  let child, closed
  let interrupted = false
  const stop = () => {
    interrupted = true
    child?.kill()
  }
  try {
    await writeFile(config, JSON.stringify({
      'external-controller-unix': socket,
      'allow-lan': false, rules: ['MATCH,REJECT'], ...route?.config,
      'unified-delay': false, 'log-level': 'silent',
      dns: { enable: false }, tun: { enable: false },
      proxies: proxies.map((p, i) => ({ ...p, name: 'check-' + i, 'interface-name': route?.nic })),
    }), { mode: 0o600 })
    child = spawn(process.env.MIHOMO_BIN || 'mihomo', ['-d', dir, '-f', config], {
      cwd: dir, env: { HOME: dir, PATH: process.env.PATH }, stdio: 'ignore',
    })
    let failed = false
    child.on('error', () => { failed = true })
    closed = new Promise(resolve => child.once('close', resolve))
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
    const api = path => request(socket, path)
    for (let i = 0; i < 100; i++) {
      if (failed || interrupted || child.exitCode !== null) break
      const version = await api('/version').catch(() => null)
      if (version?.status === 200 && version.data.meta === true) {
        const info = await api('/proxies')
        if (info.status !== 200 || proxies.some((_, i) => {
          const entry = info.data.proxies?.['check-' + i]
          return !entry || (route && entry.interface !== route.nic)
        })) {
          throw Error('Mihomo did not load the requested profiles or route.')
        }
        return await run(name => probe(api, name), version.data.version, route?.verify)
      }
      await sleep(50)
    }
    throw Error('Cannot start isolated Mihomo. Check MIHOMO_BIN and the core version.')
  } finally {
    process.removeListener('SIGINT', stop)
    process.removeListener('SIGTERM', stop)
    if (child) {
      child.kill()
      const timer = setTimeout(() => child.kill('SIGKILL'), 2000)
      await closed
      clearTimeout(timer)
    }
    await rm(dir, { recursive: true, force: true })
  }
}

export async function checkNodes(proxies, { onProgress, core = withMihomo } = {}) {
  if (proxies.length === 0 || proxies.length > 2000) throw Error('Unexpected configuration count')
  return core(proxies, async (check, version, verifyExit) => {
    async function baseline() {
      const result = await check('DIRECT')
      if (!result.delay && !(await check('DIRECT')).delay) {
        throw Error('Direct HTTPS control failed. Keeping previous subscription.')
      }
    }
    const carrier = await verifyExit?.()
    if (verifyExit && !carrier) throw Error('Missing mainland exit confirmation')
    await baseline()
    const results = proxies.map(() => [])
    for (let pass = 1; pass <= 2; pass++) {
      const pending = results.flatMap((attempts, i) => attempts.at(-1)?.delay ? [] : [i])
      if (!pending.length) break
      const queue = pending.values()
      let completed = 0, passed = 0
      async function worker() {
        for (const i of queue) {
          const result = await check('check-' + i)
          results[i].push(result)
          if (result.delay) passed++
          completed++
          if (completed % 20 === 0 || completed === pending.length) {
            onProgress?.({ pass, completed, total: pending.length, passed })
          }
        }
      }
      await Promise.all(Array.from({ length: Math.min(concurrency, pending.length) }, worker))
    }
    await baseline()
    if (verifyExit && await verifyExit() !== carrier) throw Error('Mainland exit changed during checks')
    return { results, version, carrier }
  })
}
