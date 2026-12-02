const invitePrefixes = new Map([
  ['/kuai', 'a_'],
  ['/souso', 'a_'],
  ['/smss', 'spread_'],
])

export function isTelegramSearchInvite(href) {
  if (!/^https?:\/\/t\.me\//i.test(href)) return false

  const url = new URL(href.replaceAll('&amp;', '&'))
  const prefix = invitePrefixes.get(url.pathname.toLowerCase().replace(/\/$/, ''))
  const start = url.searchParams.get('start') || ''
  return Boolean(prefix && start.startsWith(prefix) && start.length > prefix.length)
}
