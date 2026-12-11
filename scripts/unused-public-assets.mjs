import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const docs = path.join(root, 'docs')
const publicDir = path.join(docs, '.vuepress/public')
const dist = path.join(docs, '.vuepress/dist')
const args = process.argv.slice(2)
if (args.some(arg => arg !== '--delete')) throw new Error('Usage: node scripts/unused-public-assets.mjs [--delete]')
if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('请先运行 pnpm run docs:build，扫描需要静态构建产物。')

function filesIn(directory, excluded = new Set()) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name)
    if (excluded.has(file) || entry.name === '.git' || entry.name === 'node_modules') return []
    if (entry.isDirectory()) return filesIn(file, excluded)
    return entry.isFile() ? [file] : []
  })
}

const relative = (dir, file) => path.relative(dir, file).split(path.sep).join('/')
const publicFiles = new Set(filesIn(publicDir).map(file => relative(publicDir, file)))
const site = 'https://sellvpn.net/'
const used = new Set()
// These files are requested by the platform or by convention, without a page link.
const reserved = new Set(['robots.txt', 'sellvpn-logo.svg', 'favicon.ico', 'CNAME', '_worker.js', '_routes.json', '_headers', '_redirects'])
for (const name of publicFiles) {
  if (reserved.has(name) || (/^[\w-]{8,128}\.txt$/.test(name)
    && fs.readFileSync(path.join(publicDir, name), 'utf8').trim() === name.slice(0, -4))) {
    used.add(name)
  }
}

const encodeSegment = value => encodeURIComponent(value)
  .replace(/[!'()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase())
const leaves = new Set([...publicFiles].map(file => encodeSegment(path.posix.basename(file))))
// A quoted HTML URL or Markdown <destination> can contain literal spaces. Encode the
// known directory and file segments before tokenizing quoted, srcset and CSS paths.
const segments = new Set([...publicFiles].flatMap(file => file.split('/')))
const encodedSegments = [...segments]
  .filter(segment => encodeSegment(segment) !== segment)
  .sort((a, b) => b.length - a.length)
  .map(segment => [segment, encodeSegment(segment)])
const tokens = /[^\s"'`<>()\[\]{},;\\=!?&#]+/gu
function scan(file, base) {
  let content = fs.readFileSync(file, 'utf8').replaceAll('\\/', '/')
  for (const [segment, encoded] of encodedSegments) content = content.replaceAll(segment, encoded)
  const baseUrl = new URL(base, site)
  for (const [value] of content.matchAll(tokens)) {
    if (!leaves.has(value.slice(value.lastIndexOf('/') + 1))) continue
    const url = URL.parse(value, baseUrl)
    if (!url || !['sellvpn.net', 'www.sellvpn.net'].includes(url.hostname)) continue
    let pathname
    try { pathname = decodeURIComponent(url.pathname) } catch { continue }
    const name = pathname.replace(/^.*\/\.vuepress\/public\//, '/').slice(1)
    if (publicFiles.has(name)) used.add(name)
  }
}

const textFile = file => /\.(?:md|mdx|vue|[cm]?[jt]sx?|json|ya?ml|html?|css|scss|svg|xml|txt|webmanifest)$/i.test(file)
const excluded = new Set([publicDir, dist, path.join(docs, '.vuepress/.temp'), path.join(docs, '.vuepress/.cache')])
for (const file of filesIn(root, excluded).filter(textFile)) {
  const base = file.startsWith(docs + path.sep) ? docs : root
  scan(file, relative(base, file))
}
for (const file of filesIn(dist).filter(textFile)) {
  const output = relative(dist, file)
  // A copy in dist/public space alone is not evidence that anything uses it.
  if (!publicFiles.has(output)) scan(file, output)
}
// A referenced public CSS, JS or manifest may itself refer to other public files.
// Iteration over a Set includes entries added while it is being visited.
for (const name of used) {
  if (textFile(name)) scan(path.join(publicDir, name), name)
}

const unused = [...publicFiles].filter(name => !used.has(name)).sort()
let total = 0
for (const name of unused) {
  const bytes = fs.statSync(path.join(publicDir, name)).size
  console.log(`${bytes}\t${name}`)
  total += bytes
}
console.log(`未引用文件 ${unused.length} 个，共 ${total} 字节。`)
if (args.includes('--delete')) {
  for (const name of unused) fs.unlinkSync(path.join(publicDir, name))
  console.log(`已删除 ${unused.length} 个文件。`)
}
