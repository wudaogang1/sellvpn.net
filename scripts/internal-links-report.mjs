import fs from 'node:fs'
import path from 'node:path'
import { parseFragment } from 'parse5'
import { createMarkdown } from 'vuepress/markdown'
import { airportCatalogMarkdown } from './airport-catalog.mjs'

// Keep links as <a href> and omit generated heading anchors and the table of contents.
const markdown = createMarkdown({
  links: false, anchor: false, toc: false, assets: false, importCode: false, sfc: false,
}).use(airportCatalogMarkdown)

function* markdownFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory() && entry.name !== '.vuepress') yield* markdownFiles(file)
    if (entry.isFile() && entry.name.endsWith('.md')) yield file
  }
}

function pagePath(href) {
  if (!href?.startsWith('/') || href.startsWith('//')) return null
  const pathname = markdown.normalizeLink(href.split(/[?#]/, 1)[0]).replace(/\/index\.html$/, '/')
  return pathname.endsWith('/') ? pathname : `${pathname}/`
}

function anchorText(node) {
  if (node.nodeName === '#text') return node.value
  if (node.attrs?.some(attr => attr.name === 'aria-hidden' && attr.value === 'true')) return ''
  if (node.tagName === 'img') return node.attrs.find(attr => attr.name === 'alt')?.value ?? ''
  return (node.childNodes ?? []).map(anchorText).join('')
}

function* bodyLinks(node) {
  if (['pre', 'code', 'script', 'style', 'template'].includes(node.tagName)) return
  if (node.tagName === 'a') {
    const href = node.attrs.find(attr => attr.name === 'href')?.value
    const target = pagePath(href)
    if (target) yield { target, href, text: anchorText(node).replace(/\s+/g, ' ').trim() }
    return
  }
  for (const child of node.childNodes ?? []) yield* bodyLinks(child)
}

const pages = new Map()
for (const file of markdownFiles('docs')) {
  const env = {}
  const html = markdown.render(fs.readFileSync(file, 'utf8'), env)
  const url = file === path.join('docs', 'index.md') ? '/' : pagePath(env.frontmatter?.permalink)
  if (!url) throw new Error(`${file} 缺少有效的 permalink`)
  if (pages.has(url)) throw new Error(`${file} 与 ${pages.get(url).file} 使用相同的 permalink ${url}`)
  pages.set(url, { file, url, inbound: 0, outbound: 0, links: [...bodyLinks(parseFragment(html))] })
}

for (const page of pages.values()) {
  page.links = page.links.filter(link => pages.has(link.target) && link.target !== page.url)
  const targets = new Set(page.links.map(link => link.target))
  page.outbound = targets.size
  for (const url of targets) pages.get(url).inbound++
}

const rows = [...pages.values()].sort((a, b) => a.inbound - b.inbound || a.url.localeCompare(b.url))
const low = rows.filter(page => page.inbound <= 1)
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ pages: rows, lowInbound: low.map(page => page.url) }, null, 2))
} else {
  console.log(`正文内链统计（${rows.length} 个 Markdown 页面，同一来源页到同一目标页计一次，排除自链）`)
  console.log('入链\t出链\t页面')
  for (const page of rows) console.log(`${page.inbound}\t${page.outbound}\t${page.url}`)
  console.log(`\n入链 ≤ 1 的页面（${low.length}）`)
  for (const page of low) console.log(`${page.inbound}\t${page.url}\t${page.file}`)
}
