import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./publish-pages.sh', import.meta.url))
const dist = 'docs/.vuepress/dist'
const sub = 'docs/.vuepress/public/sub'
const status = {
  updatedAt: '2026-12-23T13:35:42.612Z', method: 'mihomo-https', checkOrigin: 'github',
  autoSelect: true, count: 1, removed: 0,
}

function repository(t) {
  const root = mkdtempSync(join(tmpdir(), 'publish-pages-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const cwd = join(root, 'source')
  const origin = join(root, 'origin.git')
  mkdirSync(cwd)
  const options = {
    cwd, encoding: 'utf8', stdio: 'pipe',
    env: { PATH: process.env.PATH, HOME: root, TMPDIR: root, RUNNER_TEMP: root, GIT_ALLOW_PROTOCOL: 'file' },
  }
  const git = (...args) => execFileSync('git', args, options).trim()
  const remote = (...args) => git('-C', origin, ...args)
  const publish = mode => execFileSync('bash', [script, mode], options)
  const write = (file, body, mode = 0o644) => {
    mkdirSync(dirname(join(cwd, file)), { recursive: true })
    writeFileSync(join(cwd, file), body, { mode })
  }
  git('init', '--bare', origin)
  git('init', '-b', 'main')
  git('remote', 'add', 'origin', origin)
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.org')
  write('index.html', 'old')
  write('assets/old.js', 'retained')
  write('sub/status.json', JSON.stringify({ ...status, updatedAt: '2026-12-22T13:35:42.612Z' }))
  write('sub/clash.yaml', 'old')
  write('sub/v2ray.txt', 'old')
  git('add', '.')
  git('commit', '-m', 'Initial site')
  git('push', 'origin', 'HEAD:refs/heads/gh-pages')
  write(`${sub}/status.json`, JSON.stringify(status))
  write(`${sub}/clash.yaml`, 'new clash')
  return { git, remote, publish, write }
}

test('subscription retries a concurrent site push and the next site publish keeps the new subscription', t => {
  const { git, remote, publish, write } = repository(t)
  // Advance the remote after the publisher reads gh-pages but before its push lands.
  write('index.html', 'concurrent')
  git('commit', '-am', 'Concurrent site')
  git('push', 'origin', 'main')
  write('.git/hooks/pre-push', `#!/bin/sh
set -e
rm "$0"
git --git-dir="$2" update-ref refs/heads/gh-pages refs/heads/main
`, 0o755)
  write(`${sub}/v2ray.txt`, 'new v2ray')
  write(`${sub}/debug.log`, 'must not publish')
  publish('sub')
  assert.equal(remote('rev-parse', 'gh-pages^'), remote('rev-parse', 'main'))
  assert.equal(remote('show', 'gh-pages:index.html'), 'concurrent')
  assert.deepEqual(remote('diff', '--name-only', 'gh-pages^', 'gh-pages').split('\n'), [
    'sub/clash.yaml', 'sub/status.json', 'sub/v2ray.txt',
  ])
  const latest = remote('rev-parse', 'gh-pages:sub')
  write(`${dist}/index.html`, 'new site')
  write(`${dist}/sub/status.json`, 'stale')
  publish('site')
  assert.equal(remote('show', 'gh-pages:index.html'), 'new site')
  assert.equal(remote('show', 'gh-pages:assets/old.js'), 'retained')
  assert.equal(remote('rev-parse', 'gh-pages:sub'), latest)
})

test('missing subscription files or invalid status leave gh-pages unchanged', t => {
  const { remote, publish, write } = repository(t)
  const original = remote('rev-parse', 'gh-pages')
  assert.throws(() => publish('sub'))
  write(`${sub}/v2ray.txt`, 'new v2ray')
  write(`${sub}/status.json`, JSON.stringify({ ...status, count: 0 }))
  assert.throws(() => publish('sub'))
  assert.equal(remote('rev-parse', 'gh-pages'), original)
})
