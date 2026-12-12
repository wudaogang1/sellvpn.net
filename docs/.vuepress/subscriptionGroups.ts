import { computed } from 'vue'
import { usePageData } from 'vuepress/client'

export const groupLabels = {
  supported: '有通用订阅记录',
  conditional: '有条件提供',
  limited: '暂停或受限',
  unknown: '通用订阅待核',
} as const

export interface Subscription {
  group: keyof typeof groupLabels
  anchor: string
  regions: string[]
}

export function useSubscriptions() {
  const page = usePageData<{ subscriptions: Record<string, Subscription> }>()
  return computed(() => page.value.subscriptions ?? {})
}
