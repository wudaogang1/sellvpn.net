import fs from 'node:fs'
import { parse } from 'yaml'

export const allowedTags = Object.freeze([
  '机场推荐', '机场测评', '机场优惠码', '低价机场', '流媒体解锁', 'ChatGPT',
  '客户端教程', 'Clash', 'Shadowrocket', '科学上网入门', '避坑指南', 'VPN',
])

export function readMarkdownPage(file) {
  const content = fs.readFileSync(file, 'utf8')
  const match = content.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m)
  if (!match || match.index !== 0) return { content, body: content, data: {} }

  try {
    // Keep scalar fields as written (including SEO dates and boolean flags).
    const data = parse(match[1], { schema: 'failsafe' }) ?? {}
    return { content, body: content.slice(match[0].length), data }
  } catch (cause) {
    throw new Error(`${file}: invalid YAML frontmatter: ${cause.message}`, { cause })
  }
}
