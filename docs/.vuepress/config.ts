import { defineUserConfig } from 'vuepress'
import { viteBundler } from '@vuepress/bundler-vite'
import { plumeTheme } from 'vuepress-theme-plume'
import { isTelegramSearchInvite } from './telegram-search-invite.mjs'

const siteUrl = 'https://sellvpn.net'
const siteHostPattern = /^https?:\/\/(?:www\.)?sellvpn\.net(?=[:/]|$)/i
const siteName = 'Sell VPN'
const siteDescription =
  'Sell VPN 按机场、VPN、翻墙和加速器四类需求，整理 2026 机场推荐、优惠信息、概念区别、风险提示、测评与客户端教程。'
const organizationId = `${siteUrl}/#organization`
const websiteId = `${siteUrl}/#website`
const authorUrl = `${siteUrl}/about/`
const postsUrl = `${siteUrl}/blog/`
const defaultSocialImage = `${siteUrl}/cover-airport-ranking-2026.jpg`
const generatedPageSeo = new Map([
  [
    '/blog/',
    {
      heading: '所有文章',
      title: '所有文章｜2026机场推荐、机场测评与科学上网教程',
      description: 'Sell VPN 所有文章列表，汇总2026最新机场推荐、各大机场优惠码、机场测评、VPN推荐、科学上网教程、Clash Mi与Shadowrocket配置指南。',
    },
  ],
  [
    '/blog/tags/',
    {
      heading: '按标签浏览文章',
      title: '文章标签｜机场推荐、机场测评、科学上网与客户端教程',
      description: 'Sell VPN 文章标签页，按机场推荐、机场优惠码、机场测评、科学上网、Clash教程、ChatGPT节点和流媒体解锁等标签浏览内容。',
    },
  ],
  [
    '/blog/categories/',
    {
      heading: '按分类浏览文章',
      title: '文章分类｜机场推荐、机场测评与科学上网教程',
      description: '按类别查找 Sell VPN 的机场推荐、单家服务测评、科学上网和 AI 工具教程。选购时可浏览套餐比较、优惠信息与风险提示，配置时可查找 Clash、Shadowrocket 等客户端的安装和订阅导入指南。',
    },
  ],
  [
    '/blog/archives/',
    {
      heading: '文章更新归档',
      title: '文章归档｜2026机场推荐与科学上网教程更新记录',
      description: 'Sell VPN 文章归档页，按时间查看2026机场推荐、各大机场优惠码、机场测评、科学上网教程和客户端配置指南的更新记录。',
    },
  ],
])
const affiliateHrefFragments = [
  '99ba.net',
  'bianyuanjiediantttt.xyz',
  'cocoduck.live',
  'cpdd.one',
  'edgenovaaff.com',
  'fireflyaff.com',
  'gcvipaff.cc',
  'gntvipaff.cc',
  'goflybit.com',
  'gsyaff.com',
  'hello-ssone.com',
  'jichang.best',
  'kuailiaff.com',
  'sogoaff.com',
  'speedworldaff.com',
  'v2cvipaff.cc',
  'vipaff.cc',
  'worryfreeaff.com',
  'xx-yun.com',
  'fb7777.shop',
  'xn--66tw07h.com',
  '快车.com',
]
const knownRemoteImageDimensions = new Map([
  ['https://image.ermao.net/images/blog/clashmi/20260305_103545-57abfa.png', { width: 256, height: 256 }],
  ['https://image.ermao.net/images/blog/clashmi/20260305_103743-3935fc.png', { width: 480, height: 651 }],
  ['https://image.ermao.net/images/blog/clashmi/20260305_103809-b1ab1b.png', { width: 706, height: 480 }],
  ['https://image.ermao.net/images/blog/clashmi/20260305_103816-7c1edf.png', { width: 854, height: 422 }],
  ['https://image.ermao.net/images/blog/clashmi/20260305_103836-d45527.png', { width: 480, height: 543 }],
])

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
  frontmatter: Record<string, unknown>
  data?: { git?: { updatedTime?: unknown } }
}): string =>
  toISOString(page.frontmatter.updateTime)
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
    const defaultLinkOpen = md.renderer.rules.link_open
      || ((tokens: any[], index: number, options: unknown, _env: unknown, self: any) => self.renderToken(tokens, index, options))
    const defaultImage = md.renderer.rules.image
      || ((tokens: any[], index: number, options: unknown, _env: unknown, self: any) => self.renderToken(tokens, index, options))

    md.renderer.rules.link_open = (tokens: any[], index: number, options: unknown, env: unknown, self: any) => {
      const token = tokens[index]
      const href = String(token.attrGet('href') || '')

      if (/^https?:\/\//i.test(href) && !siteHostPattern.test(href)) {
        const relations = new Set(String(token.attrGet('rel') || '').split(/\s+/).filter(Boolean))
        relations.add('noopener')
        const normalized = href.toLowerCase()
        const affiliate = /[?&#](?:aff|affid|affiliate|code|invite|invite_code|ref|referral|r)=/i.test(normalized)
          || affiliateHrefFragments.some((fragment) => normalized.includes(fragment))
          || isTelegramSearchInvite(href)
        if (affiliate) {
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
      const remoteDimensions = knownRemoteImageDimensions.get(src)
      const frontmatterCover = String((env as { frontmatter?: { cover?: unknown } })?.frontmatter?.cover || '')
      const cover = /(?:^|\/)cover-[^/?#]+/i.test(src) || src === frontmatterCover
      token.attrSet('decoding', 'async')
      token.attrSet('loading', cover ? 'eager' : 'lazy')
      if (cover) {
        token.attrSet('fetchpriority', 'high')
      }
      if (remoteDimensions) {
        token.attrSet('width', String(remoteDimensions.width))
        token.attrSet('height', String(remoteDimensions.height))
      } else if (/(?:^|\/)cover-[^/?#]+/i.test(src)) {
        token.attrSet('width', '1200')
        token.attrSet('height', '675')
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

export default defineUserConfig({
  lang: 'zh-CN',
  title: siteName,
  description: siteDescription,
  shouldPrefetch: false,
  head: [
    ['meta', { name: 'author', content: siteName }],
    ['meta', { name: 'theme-color', content: '#f8f7f3', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#111f1a', media: '(prefers-color-scheme: dark)' }],
    ['meta', { name: 'format-detection', content: 'telephone=no' }],
    ['link', { rel: 'icon', href: '/sellvpn-logo.svg', type: 'image/svg+xml' }],
  ],
  markdown: {
    links: {
      externalAttrs: {
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    },
  },
  plugins: [seoMarkdownPlugin(), generatedPageSeoPlugin()],
  theme: plumeTheme({
    home: '/',
    hostname: siteUrl,
    blogText: '所有文章',
    tagText: '文章标签',
    archiveText: '文章归档',
    categoryText: '文章分类',
    footer: { message: '© Sell VPN · 信息整理、测评方法与风险提示' },
    contributors: false,

    navbar: [
      { text: '机场推荐', link: '/posts/vpn-airport-ranking-2026/' },
      { text: '机场测评', link: '/reviews/' },
      { text: '优惠码', link: '/posts/airport-coupon-table/' },
      {
        text: '场景专题',
        items: [
          { text: '便宜机场推荐', link: '/posts/cheap-airport-ranking-2026/' },
          { text: 'ChatGPT机场推荐', link: '/posts/chatgpt-airport-ranking-2026/' },
          { text: '流媒体机场推荐', link: '/posts/streaming-airport-ranking-2026/' },
          { text: '机场测速方法', link: '/posts/airport-speed-test-method-2026/' },
          { text: '机场防跑路指南', link: '/posts/airport-risk-checklist-2026/' },
        ],
      },
      {
        text: '使用指南',
        items: [
          { text: 'VPN和机场区别', link: '/blog/vpn-vs-airport/' },
          { text: '如何挑选机场', link: '/article/jeslp91s/' },
          { text: '翻墙与科学上网入门', link: '/posts/jieshao/' },
          { text: '加速器和VPN区别', link: '/posts/accelerator-vpn-ladder-difference/' },
          { text: 'Clash Mi 教程', link: '/blog/clashmi/' },
          { text: 'Clash Verge 教程', link: '/blog/clash-verge/' },
          { text: 'Shadowrocket 教程', link: '/blog/shadowrocket/' },
          { text: '美区 Apple ID', link: '/blog/us-apple-id-register/' },
        ],
      },
      { text: '所有文章', link: '/blog/' },
      {
        text: '关于本站',
        items: [
          { text: '关于 Sell VPN', link: '/about/' },
          { text: '编辑政策', link: '/editorial-policy/' },
          { text: '测评方法', link: '/review-methodology/' },
          { text: '联盟披露', link: '/affiliate-disclosure/' },
          { text: '隐私说明', link: '/privacy/' },
          { text: '联系与纠错', link: '/article/w4q5524n/' },
        ],
      },
    ],
    profile: {
      name: siteName,
      description: '机场、VPN、翻墙与加速器指南',
      avatar: '/sellvpn-logo.svg',
    },
    social: [
      {
        icon: { svg: '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M41.4193 7.30899C41.4193 7.30899 45.3046 5.79399 44.9808 9.47328C44.8729 10.9883 43.9016 16.2908 43.1461 22.0262L40.5559 39.0159C40.5559 39.0159 40.3401 41.5048 38.3974 41.9377C36.4547 42.3705 33.5408 40.4227 33.0011 39.9898C32.5694 39.6652 24.9068 34.7955 22.2086 32.4148C21.4531 31.7655 20.5897 30.4669 22.3165 28.9519L33.6487 18.1305C34.9438 16.8319 36.2389 13.8019 30.8426 17.4812L15.7331 27.7616C15.7331 27.7616 14.0063 28.8437 10.7686 27.8698L3.75342 25.7055C3.75342 25.7055 1.16321 24.0823 5.58815 22.459C16.3807 17.3729 29.6555 12.1786 41.4193 7.30899Z"></path> </g></svg>' },
        link: 'https://t.me/sellvpn000'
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
