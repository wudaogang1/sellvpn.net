import { tinyglobby } from 'vuepress/utils'
import { readMarkdownPage } from './content-tags.mjs'

const files = tinyglobby.globSync('docs/**/*.md', { dot: true, ignore: ['docs/.vuepress/**'] })
const counts = new Map()
let taggedPages = 0
for (const file of files) {
  const { data } = readMarkdownPage(file)
  if (!Object.hasOwn(data, 'tags')) continue
  if (!Array.isArray(data.tags) || data.tags.some(tag => typeof tag !== 'string')) {
    throw new Error(`${file}: tags must be a list of strings`)
  }
  if (data.tags.length) taggedPages++
  for (const tag of new Set(data.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1)
}

console.log(`共 ${files.length} 个 Markdown 页面，其中 ${taggedPages} 个有标签，共 ${counts.size} 个不同标签。`)
console.log('使用页数\t标签')
for (const [tag, count] of [...counts].sort(([a, n], [b, m]) => m - n || a.localeCompare(b, 'zh-CN'))) {
  console.log(`${count}\t${tag}`)
}
