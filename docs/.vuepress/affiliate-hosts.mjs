import { isTelegramSearchInvite } from './telegram-search-invite.mjs'

// List the provider domain (also covers subdomains) or the IP of a direct entry.
export const affiliateHostFragments = [
  '99ba.net',
  'andygg.com',
  'bianyuanjiediantttt.xyz',
  'civetaff.com',
  'cocoduck.live',
  'cpdd.one',
  'dalaoyunaff.com',
  'edgenovaaff.com',
  'fb7777.shop',
  'fireflyaff.com',
  'gcvipaff.cc',
  'gntvipaff.cc',
  'goflybit.com',
  'gsyaff.com',
  'hello-ssone.com',
  'huanqiutiaff.com',
  'invisibleaff.com',
  'jichang.best',
  'jisu518.com',
  'jisuyun666.com',
  'kuailiaff.com',
  'liulianyunaff.com',
  'shandianshuaff.com',
  'shenxingaff.com',
  'speedworldaff.com',
  'v2yunvipaff.com',
  'vipaff.cc',
  'wenliandl.com',
  'worryfreeaff.com',
  'xiaomingtg.com',
  'xinghuatg.com',
  'xn--66tw07h.com',
  'xx-yun.com',
  'yunjiexianaff.com',
  '快车.com',
  '47.86.34.254',
  '47.243.112.133',
  '103.73.220.147',
  '103.73.220.148',
  '141.11.77.26',
  '141.11.77.85',
  '216.236.63.115',
  '216.236.63.122',
]

const affiliateHosts = affiliateHostFragments.map(host => new URL(`https://${host}`).hostname)
const referralKey = /^(?:aff|affid|affiliate|code|invite|invite_code|inviter|ref|referral|r)$/i

export function getExternalHttpUrl(href) {
  let url = href
  if (!(url instanceof URL)) {
    if (typeof href !== 'string') return null
    const normalized = href.trim().replace(/^<|>$/g, '').replaceAll('&amp;', '&')
    if (!/^https?:\/\//i.test(normalized)) return null
    try {
      url = new URL(normalized)
    } catch {
      return null
    }
  }
  if (!['http:', 'https:'].includes(url.protocol) || /^(?:www\.)?sellvpn\.net\.?$/.test(url.hostname)) return null
  return url
}

export function isAffiliateUrl(href) {
  const url = getExternalHttpUrl(href)
  if (!url) return false

  const hostname = url.hostname.replace(/\.$/, '')
  if (affiliateHosts.some(host => hostname === host || hostname.endsWith(`.${host}`))) return true
  if (isTelegramSearchInvite(url.href)) return true

  // Registration forms may put referral parameters after a hash route such as #/register.
  const fragment = url.hash.slice(1)
  const hashParams = new URLSearchParams(fragment.slice(fragment.indexOf('?') + 1))
  return [...url.searchParams.keys(), ...hashParams.keys()].some(key => referralKey.test(key))
}
