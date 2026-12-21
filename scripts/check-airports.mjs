import { pageState } from './account-page-state.mjs'
import { checkAccountPage } from './check-account-page.mjs'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import { isIP } from 'node:net'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const dataDirectory = fileURLToPath(new URL('../data/', import.meta.url))
const dayMs = 24 * 60 * 60 * 1000
const redirectStatuses = new Set([301, 302, 303, 307, 308])
const certificateError = /CERT|SELF_SIGNED|CRL|ISSUER|VERIFY_LEAF|INVALID_CA|INVALID_PURPOSE|PATH_LENGTH_EXCEEDED|KEY_TOO_SMALL|MD_TOO_WEAK|HOSTNAME_MISMATCH/

function readCatalog(directory) {
  const catalog = JSON.parse(fs.readFileSync(path.join(directory, 'airports.json'), 'utf8'))
  if (!Array.isArray(catalog) || !catalog.length) throw new Error('Airport catalog is empty')
  const extra = path.join(directory, 'monitor-only.json')
  if (fs.existsSync(extra)) catalog.push(...JSON.parse(fs.readFileSync(extra, 'utf8')))
  const ids = new Set()
  for (const airport of catalog) {
    const url = new URL(airport.entryUrl)
    if (!airport.id || ids.has(airport.id) || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      throw new Error(`Invalid airport catalog entry: ${airport.id}`)
    }
    ids.add(airport.id)
  }
  return catalog
}

async function requestEntry(entryUrl, fetchImpl, timeoutMs) {
  let url = new URL(entryUrl)
  // Fetches measure the web entry document. URL fragments are handled by the browser.
  url.hash = ''
  const start = performance.now()
  const signal = AbortSignal.timeout(timeoutMs)
  let httpStatus = null
  let tlsValid = null
  let error = null

  try {
    for (let redirects = 0; ; redirects++) {
      const response = await fetchImpl(url, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'User-Agent': 'SellVPN-Entry-Monitor/1.0 (+https://sellvpn.net/status/)' },
        signal,
      })
      httpStatus = response.status
      tlsValid = url.protocol === 'https:' ? true : null
      // Availability and latency are measured at the response headers.
      void response.body?.cancel().catch(() => {})
      const location = response.headers.get('location')
      if (!redirectStatuses.has(httpStatus) || !location) {
        if (!response.ok) error = `HTTP_${httpStatus}`
        break
      }
      if (redirects >= 20) {
        error = 'TOO_MANY_REDIRECTS'
        break
      }
      const destination = URL.parse(location, url)
      if (!destination || !['http:', 'https:'].includes(destination.protocol) || destination.username || destination.password) {
        error = 'INVALID_REDIRECT'
        break
      }
      destination.hash = ''
      url = destination
      httpStatus = null
      tlsValid = null
    }
  } catch (failure) {
    // Node fetch wraps DNS, TCP and certificate failures in a TypeError with a cause.
    error = signal.aborted ? 'TIMEOUT' : String(failure.cause?.code || failure.code || 'FETCH_ERROR')
    if (certificateError.test(error)) tlsValid = false
  }

  return {
    checkedAt: new Date().toISOString(),
    available: error === null,
    httpStatus,
    finalUrl: url.href,
    latencyMs: Math.round(performance.now() - start),
    tlsValid,
    error,
  }
}

export async function checkAirport(airport, { fetchImpl = fetch, timeoutMs = 15_000 } = {}) {
  let result = await requestEntry(airport.entryUrl, fetchImpl, timeoutMs)
  let attempts = 1
  const transient = result.httpStatus === null || [408, 425, 429].includes(result.httpStatus) || result.httpStatus >= 500
  if (!result.available && result.tlsValid !== false && transient) {
    await delay(250)
    result = await requestEntry(airport.entryUrl, fetchImpl, timeoutMs)
    attempts++
  }
  const host = new URL(airport.entryUrl).hostname.replace(/^\[|\]$/g, '')
  return { id: airport.id, name: airport.name, entryUrl: airport.entryUrl, isIpEntry: isIP(host) !== 0, attempts, ...result }
}

function readArchive(directory) {
  const runs = []
  for (const file of fs.readdirSync(directory).filter(name => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort()) {
    const daily = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'))
    if (!Array.isArray(daily)) throw new Error(`Unexpected history format in ${file}`)
    for (const run of daily) runs.push(run)
  }
  return runs
}

function writeJson(file, value) {
  const content = JSON.stringify(value, null, 2) + '\n'
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) return
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    fs.writeFileSync(temporary, content)
    fs.renameSync(temporary, file)
  } finally {
    fs.rmSync(temporary, { force: true })
  }
}

export function summarize(runs, catalog) {
  const asOf = runs.at(-1).checkedAt
  const cutoff = Date.parse(asOf) - 30 * dayMs
  const counts = new Map(catalog.map(({ id }) => [id, { id, checks: 0, availableChecks: 0 }]))
  const previousPage = new Map()
  const previous = new Map()
  const changelog = []
  const observations = runs.flatMap(run => run.results.map(row => ({ row, source: run.source })))
  // Two monitors may finish in a different order from their checks for one provider.
  observations.sort((a, b) => a.row.checkedAt.localeCompare(b.row.checkedAt))
  for (const { row, source } of observations) {
    if (previous.has(row.id) && previous.get(row.id) !== row.available) {
      changelog.push({ id: row.id, name: row.name, checkedAt: row.checkedAt, available: row.available, source })
    }
    previous.set(row.id, row.available)
    const state = pageState(row.accountPage)
    if (state !== 'unknown') {
      if (previousPage.has(row.id) && previousPage.get(row.id) !== state) {
        changelog.push({ id: row.id, name: row.name, checkedAt: row.checkedAt, available: state === 'ready', source, scope: 'accountPage' })
      }
      previousPage.set(row.id, state)
    }
    const count = counts.get(row.id)
    if (count && Date.parse(row.checkedAt) > cutoff) {
      count.checks++
      if (row.available) count.availableChecks++
    }
  }
  const results = [...counts.values()].map(count => ({
    ...count,
    availabilityPct: count.checks ? Number((100 * count.availableChecks / count.checks).toFixed(2)) : null,
  }))
  return { summary: { windowDays: 30, asOf, results }, changelog }
}

export function publishRun(directory, catalog, snapshot) {
  // The workflow serializes checkouts. This lock also protects concurrent writers in one checkout.
  const lock = path.join(directory, '.update.lock')
  const fd = fs.openSync(lock, 'wx')
  try {
    const runs = readArchive(directory)
    const exists = runs.some(run => run.runId === snapshot.runId && run.source === snapshot.source)
    if (!exists) runs.push(snapshot)
    runs.sort((a, b) => a.checkedAt.localeCompare(b.checkedAt) || a.runId.localeCompare(b.runId))
    if (!exists) {
      const day = snapshot.checkedAt.slice(0, 10)
      writeJson(path.join(directory, day + '.json'), runs.filter(run => run.checkedAt.startsWith(day)))
    }
    // The daily archive is authoritative. A retry can rebuild interrupted derived writes.
    const { summary, changelog } = summarize(runs, catalog)
    writeJson(path.join(directory, 'summary-30d.json'), summary)
    writeJson(path.join(directory, 'changelog.json'), changelog)
    writeJson(path.join(directory, 'latest.json'), runs.at(-1))
  } finally {
    fs.closeSync(fd)
    fs.unlinkSync(lock)
  }
}

export async function runMonitor({
  directory = dataDirectory,
  source = process.env.GITHUB_ACTIONS === 'true' ? 'github-actions' : 'local',
  runId = source === 'github-actions' ? process.env.GITHUB_RUN_ID : randomUUID(),
  fetchImpl = fetch,
  checkPages = fetchImpl === fetch,
} = {}) {
  if (!runId) throw new Error('Missing monitor run ID')
  if (fetchImpl === fetch && process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0') {
    throw new Error('Certificate verification must be enabled to measure TLS validity')
  }
  const catalog = readCatalog(directory)
  const archive = path.join(directory, 'airport-status')
  fs.mkdirSync(archive, { recursive: true })
  let snapshot = readArchive(archive).find(run => run.source === source && run.runId === runId)
  if (!snapshot) {
    const results = new Array(catalog.length)
    const browser = checkPages ? await (await import('@playwright/test')).chromium.launch() : null
    let next = 0
    async function worker() {
      while (next < catalog.length) {
        const index = next++
        const result = await checkAirport(catalog[index], { fetchImpl })
        if (browser && result.available) {
          result.accountPage = await checkAccountPage(browser, catalog[index])
          // A route selector may choose a different destination on a fresh visit.
          if (pageState(result.accountPage) === 'unknown' && !result.accountPage.formVisible) {
            const retry = await checkAccountPage(browser, catalog[index])
            if (retry.formVisible || retry.configStatus !== null || retry.navigationError) result.accountPage = retry
            result.pageAttempts = 2
          }
          result.checkedAt = new Date().toISOString()
        }
        results[index] = result
      }
    }
    try {
      await Promise.all(Array.from({ length: Math.min(6, catalog.length) }, worker))
    } finally {
      await browser?.close()
    }
    snapshot = { runId, source, checkedAt: new Date().toISOString(), results }
  }
  publishRun(archive, catalog, snapshot)
  return snapshot
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const run = await runMonitor()
  console.log(`${run.checkedAt} (${run.source}) ${run.results.filter(row => row.available).length}/${run.results.length} entries reachable`)
}
