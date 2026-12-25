import { collections as generatedPageSeo } from './collectionSeo.mjs'
import { subscriptionIndex } from './subscriptionIndex'
import { defineUserConfig } from 'vuepress'
import { viteBundler } from '@vuepress/bundler-vite'
import { getLocalImageDimensions } from './local-image-dimensions.mjs'
import { plumeTheme } from 'vuepress-theme-plume'
import { getExternalHttpUrl, isAffiliateUrl } from './affiliate-hosts.mjs'
import { planExplorerMarkdown } from './planExplorerMarkdown'
import { responsiveTables } from './responsiveTables'
import { blogFeed } from './blogFeed'
import { homeAirportDirectory } from './homeAirports'
import { airportCatalogMarkdown } from '../../scripts/airport-catalog.mjs'
import { airportReviewBrands } from './theme/airportReviewBrands'
import airportCatalog from '../../data/airports.json'
import airportSnapshot from '../../data/airport-status/latest.json'

const siteUrl = 'https://sellvpn.net'
const siteName = 'Sell VPN'
const siteDescription =
  'Sell VPN 按机场、VPN、翻墙和加速器四类需求，整理 2026 机场推荐、优惠信息、概念区别、风险提示、测评与客户端教程。'
const organizationId = `${siteUrl}/#organization`
const websiteId = `${siteUrl}/#website`
const authorUrl = `${siteUrl}/about/`
const postsUrl = `${siteUrl}/blog/`
const defaultSocialImage = `${siteUrl}/cover-airport-ranking-2026.jpg`
const toISOString = (value: unknown): string => {
  if (!value) return ''
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : value.toISOString()

  const normalized = String(value).trim().replace(/\//g, '-')
  const withTimezone = /^\d{4}-\d{2}-\d{2}$/.test(normalized)
    ? `${normalized}T00:00:00.000Z`
    : /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(normalized)
      ? `${normalized.replace(' ', 'T')}Z`
      : normalized
  const date = new Date(withTimezone)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

const modifiedISOString = (page: {
  path?: string
  frontmatter: Record<string, unknown>
  data?: { git?: { updatedTime?: unknown } }
}): string =>
  (page.path === '/status/' ? airportSnapshot.checkedAt : '')
  || toISOString(page.frontmatter.updateTime)
  || toISOString(page.data?.git?.updatedTime)
  || toISOString(page.frontmatter.date)
  || toISOString(page.frontmatter.createTime)

const escapeHtml = (value: unknown): string => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

const organization = {
  '@type': 'Organization',
  '@id': organizationId,
  name: siteName,
  url: siteUrl,
  email: 'mailto:wudaogang0@outlook.com',
  sameAs: ['https://t.me/sellvpn000'],
  logo: {
    '@type': 'ImageObject',
    url: `${siteUrl}/sellvpn-logo.svg`,
    width: 512,
    height: 512,
  },
}

const editorialAuthor = {
  '@type': 'Organization',
  '@id': `${authorUrl}#organization`,
  name: siteName,
  url: authorUrl,
}

const breadcrumbJsonLd = (page: {
  path: string
  title?: string
  filePathRelative?: string | null
  frontmatter: Record<string, unknown>
  data?: { categoryList?: Array<{ id: string; name: string }> }
}) => {
  const article = Boolean(
    page.filePathRelative
    && page.frontmatter.article !== false
    && page.path !== '/'
    && page.path !== '/article/w4q5524n/',
  )
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: '首页',
      item: siteUrl,
    },
  ]

  if (article) {
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: '所有文章',
      item: postsUrl,
    })

  }

  items.push({
    '@type': 'ListItem',
    position: items.length + 1,
    name: page.title || siteName,
    item: `${siteUrl}${page.path}`,
  })

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
}

const seoMarkdownPlugin = () => ({
  name: 'sellvpn-seo-markdown',
  extendsMarkdown: (md: any) => {
    md.use(airportCatalogMarkdown, airportReviewBrands)
    md.use(planExplorerMarkdown)
    md.use(responsiveTables)
    const defaultLinkOpen = md.renderer.rules.link_open
      || ((tokens: any[], index: number, options: unknown, _env: unknown, self: any) => self.renderToken(tokens, index, options))
    const defaultImage = md.renderer.rules.image
      || ((tokens: any[], index: number, options: unknown, _env: unknown, self: any) => self.renderToken(tokens, index, options))

    md.renderer.rules.link_open = (tokens: any[], index: number, options: unknown, env: unknown, self: any) => {
      const token = tokens[index]
      const href = String(token.attrGet('href') || '')

      const url = getExternalHttpUrl(href)
      if (url) {
        const relations = new Set(String(token.attrGet('rel') || '').split(/\s+/).filter(Boolean))
        relations.add('noopener')
        if (isAffiliateUrl(url)) {
          relations.add('nofollow')
          relations.add('sponsored')
        } else {
          relations.delete('nofollow')
          relations.delete('sponsored')
        }
        token.attrSet('rel', [...relations].join(' '))
      }

      return defaultLinkOpen(tokens, index, options, env, self)
    }

    md.renderer.rules.image = (tokens: any[], index: number, options: unknown, env: unknown, self: any) => {
      const token = tokens[index]
      const src = String(token.attrGet('src') || '')
      const dimensions = getLocalImageDimensions(src)
      const frontmatterCover = String((env as { frontmatter?: { cover?: unknown } })?.frontmatter?.cover || '')
      const cover = /(?:^|\/)cover-[^/?#]+/i.test(src) || src === frontmatterCover
      token.attrSet('decoding', 'async')
      token.attrSet('loading', cover ? 'eager' : 'lazy')
      if (cover) {
        token.attrSet('fetchpriority', 'high')
      }
      if (dimensions) {
        if (!token.attrGet('width')) token.attrSet('width', String(dimensions.width))
        if (!token.attrGet('height')) token.attrSet('height', String(dimensions.height))
      }
      return defaultImage(tokens, index, options, env, self)
    }
  },
})

const generatedPageSeoPlugin = () => ({
  name: 'sellvpn-generated-page-seo',
  extendsPageOptions: (options: { path?: string; frontmatter?: Record<string, any> }) => {
    const seo = options.path ? generatedPageSeo.get(options.path) : undefined
    if (!seo) return

    const canonical = `${siteUrl}${options.path}`
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: seo.heading,
      description: seo.description,
      inLanguage: 'zh-CN',
      isPartOf: { '@id': websiteId },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: '首页',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: seo.heading,
            item: canonical,
          },
        ],
      },
    }
    options.frontmatter ||= {}
    options.frontmatter.title = seo.title
    options.frontmatter.description = seo.description
    options.frontmatter.head = [
      ...(Array.isArray(options.frontmatter.head) ? options.frontmatter.head : []),
      ['meta', { name: 'robots', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' }],
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:site_name', content: siteName }],
      ['meta', { property: 'og:title', content: seo.title }],
      ['meta', { property: 'og:description', content: seo.description }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:locale', content: 'zh_CN' }],
      ['meta', { property: 'og:image', content: defaultSocialImage }],
      ['meta', { property: 'og:image:alt', content: seo.title }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:title', content: seo.title }],
      ['meta', { name: 'twitter:description', content: seo.description }],
      ['meta', { name: 'twitter:image', content: defaultSocialImage }],
      ['meta', { name: 'twitter:image:alt', content: seo.title }],
      ['script', { type: 'application/ld+json', 'data-seo-schema': 'collection' }, JSON.stringify(schema)],
    ]
  },
  extendsPage: (page: {
    filePathRelative?: string | null
    data: { title: string }
    frontmatter: Record<string, any>
  }) => {
    // Only expose a failed check when it covers the current entry for this review.
    const airport = airportCatalog.find(item => item.reviewPath === page.frontmatter.permalink)
    const failure = airport && airportSnapshot.results.find(item =>
      item.id === airport.id && item.entryUrl === airport.entryUrl && item.available === false,
    )
    if (failure) {
      page.frontmatter.entryFailure = {
        id: failure.id,
        time: failure.checkedAt.slice(0, 16).replace('T', ' '),
      }
    }
    const title = page.frontmatter.title
    if (page.filePathRelative && title && page.data.title === `${title} | 所有文章`) {
      page.data.title = title
    }
    if (
      page.filePathRelative
      && page.frontmatter.article !== false
      && page.frontmatter.excerpt === undefined
      && page.frontmatter.description
    ) {
      page.frontmatter.excerpt = `<p>${escapeHtml(page.frontmatter.description)}</p>`
    }
  },
})

const clashMiDownload = { text: 'Clash Mi 下载', link: '/blog/clashmi/#android-harmony-windows-linux' }
const hiddifyGuide = { text: 'Hiddify 教程', link: '/blog/hiddify/' }
const desktopClients = [
  { text: 'FlClash 桌面版教程', link: '/blog/flclash/' },
  clashMiDownload,
  { text: 'v2rayN 教程', link: '/blog/v2rayn/' },
  hiddifyGuide,
]

export default defineUserConfig({
  alias: app => ({
    '@theme/VPBackToTop.vue': app.dir.source('.vuepress/theme/components/BackToTop.vue'),
  }),
  lang: 'zh-CN',
  title: siteName,
  description: siteDescription,
  shouldPrefetch: false,
  head: [
    ['meta', { name: 'author', content: siteName }],
    ['meta', { name: 'theme-color', content: '#f8f8f5', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#111f29', media: '(prefers-color-scheme: dark)' }],
    ['meta', { name: 'format-detection', content: 'telephone=no' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: 'SellVPN', href: '/rss.xml' }],
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48' }],
    ['link', { rel: 'icon', href: '/sellvpn-logo.svg?v=2', type: 'image/svg+xml', sizes: 'any' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' }],
  ],
  markdown: {
    links: {
      externalAttrs: {
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    },
  },
  plugins: [seoMarkdownPlugin(), generatedPageSeoPlugin(), homeAirportDirectory, subscriptionIndex, blogFeed],
  theme: plumeTheme({
    home: '/',
    hostname: siteUrl,
    blogText: '所有文章',
    tagText: '文章标签',
    archiveText: '文章归档',
    categoryText: '文章分类',
    transition: { postList: false },
    footer: { message: '© Sell VPN' },
    contributors: false,

    navbar: [
      { text: '首页', link: '/' },
      { text: '归档', link: '/blog/archives/' },
      { text: '免费机场', link: '/free/' },
      {
        text: '机场指南',
        items: [
          { text: '机场名录', link: '/airports/' },
          { text: '套餐对比', link: '/posts/vpn-airport-ranking-2026/' },
          { text: '测评目录', link: '/reviews/' },
          { text: '入口监测', link: '/status/' },
          { text: '优惠码', link: '/posts/airport-coupon-table/' },
          { text: '订阅与节点地区', link: '/posts/airport-subscription-clients-regions/' },
          { text: '便宜机场推荐', link: '/posts/cheap-airport-ranking-2026/' },
          { text: 'ChatGPT 地区报错排查', link: '/posts/chatgpt-airport-ranking-2026/' },
          { text: '流媒体机场推荐', link: '/posts/streaming-airport-ranking-2026/' },
          { text: '机场测速方法', link: '/posts/airport-speed-test-method-2026/' },
          { text: '机场防跑路指南', link: '/posts/airport-risk-checklist-2026/' },
        ],
      },
      {
        text: '教程',
        items: [
          {
            text: '入门与选购',
            items: [
              { text: 'VPN 和机场的区别', link: '/blog/vpn-vs-airport/' },
              { text: '如何挑选机场', link: '/article/jeslp91s/' },
              { text: '翻墙与科学上网入门', link: '/posts/jieshao/' },
              { text: '加速器和 VPN 的区别', link: '/posts/accelerator-vpn-ladder-difference/' },
            ],
          },
          {
            text: 'iOS / iPadOS',
            items: [
              { text: 'Clash Mi 教程', link: '/blog/clashmi/' },
              { text: 'Shadowrocket 教程', link: '/blog/shadowrocket/' },
              hiddifyGuide,
              { text: '美区 Apple ID', link: '/blog/us-apple-id-register/' },
            ],
          },
          {
            text: 'Android',
            items: [
              { text: 'FlClash 安卓版教程', link: '/blog/flclash-android/' },
              clashMiDownload,
              { text: 'v2rayNG 安卓版教程', link: '/blog/v2rayng/' },
              hiddifyGuide,
            ],
          },
          { text: 'HarmonyOS', items: [clashMiDownload] },
          ...['Windows', 'macOS'].map(system => ({
            text: system,
            items: [
              { text: 'Clash Verge 教程', link: '/blog/clash-verge/' },
              ...desktopClients,
            ],
          })),
          { text: 'Linux', items: desktopClients },
        ],
      },
      { text: '友链', link: '/friends/' },
      { text: '关于', link: '/about/' },
    ],
    navbarSocialInclude: [],
    social: [
      {
        icon: {
          name: 'Telegram',
          svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 11 20.6 3.6Q23 2.7 22.5 5.3L20 19Q19.7 21 17.8 20L11 15.1Q10 14.4 11 13.5L17.7 7.4 8.4 13.3Q7.5 13.9 6.4 13.6L2 12.3Q.4 11.7 2 11Z"/></svg>',
        },
        link: 'https://t.me/sellvpn000',
      },
    ],
    plugins: {
      sitemap: {
        changefreq: 'weekly',
        excludePaths: ['/404.html'],
        modifyTimeGetter: (page) => modifiedISOString(page),
      },
      seo: {
        canonical: siteUrl,
        author: {
          name: siteName,
          url: authorUrl,
        },
        fallBackImage: `${siteUrl}/cover-airport-ranking-2026.jpg`,
        isArticle: (page) => Boolean(
          page.filePathRelative
          && page.frontmatter.article !== false
          && page.path !== '/'
          && page.path !== '/article/w4q5524n/',
        ),
        ogp: (ogp, page) => {
          const article = Boolean(
            page.filePathRelative
            && page.frontmatter.article !== false
            && page.path !== '/'
            && page.path !== '/article/w4q5524n/',
          )
          const title = String(ogp['og:title'] || page.title || siteName)
          const description = String(ogp['og:description'] || page.frontmatter.description || siteDescription)
          const image = String(ogp['og:image'] || `${siteUrl}/cover-airport-ranking-2026.jpg`)
          const result = {
            ...ogp,
            'og:site_name': siteName,
            'og:locale': 'zh_CN',
            'og:image': image,
            'og:image:alt': title,
            'twitter:card': 'summary_large_image',
            'twitter:title': title,
            'twitter:description': description,
            'twitter:image': image,
            'twitter:image:src': image,
            'twitter:image:alt': title,
          }

          if (article) {
            const modified = modifiedISOString(page)
            result['article:author'] = authorUrl
            result['article:published_time'] = toISOString(page.frontmatter.createTime || page.frontmatter.date)
            result['article:modified_time'] = modified
            result['og:updated_time'] = modified
          } else {
            delete result['article:author']
            delete result['article:tag']
            delete result['article:published_time']
            delete result['article:modified_time']
            delete result['og:updated_time']
          }

          return result
        },
        customHead: (head, page) => {
          const robots =
            page.path === '/404.html'
              ? 'noindex, nofollow'
              : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'

          head.unshift(['meta', { name: 'robots', content: robots }])

          if (page.path === '/status/') {
            head.push(['script', { type: 'application/ld+json' }, JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Dataset',
              '@id': `${siteUrl}/status/#dataset`,
              url: `${siteUrl}/status/`,
              name: page.frontmatter.title,
              description: page.frontmatter.description,
              dateModified: airportSnapshot.checkedAt,
              creator: organization,
              inLanguage: 'zh-CN',
            })])
          }

          if (page.path !== '/' && page.path !== '/404.html') {
            head.unshift([
              'script',
              { type: 'application/ld+json' },
              JSON.stringify(breadcrumbJsonLd(page)),
            ])
          }

          const cover = String(page.frontmatter.cover || '')
          if (/^https?:\/\//i.test(cover)) {
            const origin = new URL(cover).origin
            head.unshift(['link', { rel: 'dns-prefetch', href: origin }])
            head.unshift(['link', { rel: 'preconnect', href: origin, crossorigin: '' }])
          }

          if (page.path === '/') {
            head.unshift([
              'script',
              { type: 'application/ld+json' },
              JSON.stringify({
                '@context': 'https://schema.org',
                ...organization,
                contactPoint: {
                  '@type': 'ContactPoint',
                  contactType: 'editorial corrections',
                  url: `${siteUrl}/article/w4q5524n/`,
                },
              }),
            ])
            head.unshift([
              'script',
              { type: 'application/ld+json' },
              JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                '@id': websiteId,
                name: siteName,
                url: siteUrl,
                publisher: { '@id': organizationId },
                inLanguage: 'zh-CN',
              }),
            ])
          }
        },
        jsonLd: (jsonLD, page) => {
          if ('@type' in jsonLD && jsonLD['@type'] === 'Article') {
            const datePublished = toISOString(page.frontmatter.createTime || page.frontmatter.date)
            const dateModified = modifiedISOString(page)

            return {
              ...jsonLD,
              ...(datePublished ? { datePublished } : {}),
              ...(dateModified ? { dateModified } : {}),
              ...(page.frontmatter.description ? { description: page.frontmatter.description } : {}),
              author: [editorialAuthor],
              publisher: organization,
              inLanguage: 'zh-CN',
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': `${siteUrl}${page.path}`,
              },
            }
          }

          if (page.path === '/') {
            return {
              ...jsonLD,
              '@id': `${siteUrl}/#webpage`,
              url: siteUrl,
              isPartOf: { '@id': websiteId },
              publisher: { '@id': organizationId },
              inLanguage: 'zh-CN',
            }
          }

          return {
            ...jsonLD,
            '@id': `${siteUrl}${page.path}#webpage`,
            url: `${siteUrl}${page.path}`,
            isPartOf: { '@id': websiteId },
            publisher: { '@id': organizationId },
            inLanguage: 'zh-CN',
          }
        },
      },
      markdownMath: false,
      llmstxt: {
        domain: siteUrl,
        llmsTxt: true,
        llmsFullTxt: false,
        llmsPageTxt: false,
        filter: (page) => page.path !== '/404.html',
        llmsTxtTemplate: '# {title}\n\n> {description}\n\n{details}\n\n## 内容目录\n\n{toc}',
        llmsTxtTemplateGetter: {
          title: siteName,
          description: siteDescription,
          details: '本文件列出站内公开内容，链接均应与页面 canonical 网址保持一致。',
        },
      },
    },
    markdown: {
      collapse: true,
    },
    collections: [
      {
        type: 'post',
        dir: '/',
        title: '所有文章',
        include: ['**/*.md'],
        exclude: ['index.md'],
        postList: true,
        link: '/blog/',
        tags: true,
        tagsLink: '/blog/tags/',
        tagsTheme: 'brand',
        tagsText: '文章标签',
        categories: true,
        categoriesLink: '/blog/categories/',
        categoriesText: '文章分类',
        archives: true,
        archivesLink: '/blog/archives/',
        archivesText: '文章归档',
      },
    ],
  }),
  bundler: viteBundler({
    viteOptions: {
      build: {
        rolldownOptions: {
          output: {
            // Keep Markdown source filenames out of published chunk URLs.
            chunkFileNames: 'assets/chunk-[hash].js',
          },
        },
      },
      optimizeDeps: {
        exclude: [
          'mark.js/src/vanilla.js',
          '@vueuse/integrations/useFocusTrap',
          '@vueuse/core',
          'bcrypt-ts/browser',
          '@vuepress/helper/client',
          '@iconify/vue',
          '@iconify/vue/offline'
        ]
      }
    }
  }),
})
