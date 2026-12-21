import { writeFile } from 'node:fs/promises'
import type { Plugin } from 'vuepress/core'

const site = 'https://sellvpn.net'
const escapeXml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Treat Plume's timezone-less creation dates as UTC, matching the article metadata.
function publishedAt(value: unknown): number {
  if (value instanceof Date) return value.getTime()
  const date = String(value ?? '').trim().replaceAll('/', '-').replace(' ', 'T')
  return Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(date) ? date + 'Z' : date)
}

export const blogFeed: Plugin = {
  name: 'sellvpn-blog-feed',
  async onGenerated(app) {
    const items = app.pages
      .filter(({ filePathRelative, path, frontmatter }) =>
        filePathRelative && path !== '/' && path !== '/article/w4q5524n/'
        && frontmatter.article !== false && !frontmatter.draft)
      .map(page => ({ page, date: publishedAt(page.frontmatter.createTime || page.frontmatter.date) }))
      .filter(({ date }) => Number.isFinite(date))
      .sort((a, b) => b.date - a.date || a.page.path.localeCompare(b.page.path))
      .slice(0, 20)
      .map(({ page, date }) => {
        const url = escapeXml(site + page.path)
        return `    <item>
      <title>${escapeXml(page.frontmatter.title || page.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>
      <description>${escapeXml(page.frontmatter.description || '')}</description>
    </item>`
      })
    const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>SellVPN</title>
    <link>${site}/</link>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>SellVPN 的网络笔记、客户端教程与机场测评</description>
    <language>zh-CN</language>
${items.join('\n')}
  </channel>
</rss>
`
    await writeFile(app.dir.dest('rss.xml'), feed)
  },
}
