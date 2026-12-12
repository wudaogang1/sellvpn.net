// 仅收录「机场订阅客户端与地区」通用订阅组中有具体导入入口或配置记录的品牌。
// 缺少标记表示证据不足。杏花云只在教程中列出客户端，瞬云的 iOS 资料未确认具体入口。
export const clientEvidence: Record<string, { clash?: boolean; shadowrocket?: boolean; note: string }> = {
  wangjikuai: {
    shadowrocket: true,
    note: '面板记录列有 Shadowrocket 和 FlClash 导入选项，未核实其他 Clash 客户端或实际连接。',
  },
  cocoduck: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日会员中心列出 Clash 主备订阅和 Shadowrocket 入口，未验证导入后的连接。',
  },
  shanshuiyun: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日仪表板可见订阅导入入口，后台文档列出 Clash Verge、Clash Meta 和 Shadowrocket 配置方式，实际连接待测。',
  },
  jisu123: {
    clash: true, shadowrocket: true,
    note: '后台记录列有 Clash Verge 和 Shadowrocket 入口，12 月 9 日可查重新导入订阅的公告，实际连接待测。',
  },
  xiaomingcloud: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日账户总览提供复制订阅地址及 Clash、Shadowrocket 导入入口，未验证各档套餐的实际连接。',
  },
  '99ba': {
    clash: true, shadowrocket: true,
    note: '12 月 9 日试用账户列出 Clash/Mihomo 和 Shadowrocket 格式，当次未导出配置或测试连接。',
  },
  shunyun: {
    clash: true,
    note: '12 月 9 日 macOS 导入菜单列出 Clash Verge 和 ClashX Meta，未验证导入后的连接。',
  },
  chongshangyunxiao: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日免费账户的快速订阅菜单列出 Clash、Clash Meta、Clash Verge 和 Shadowrocket，当次未实际导入或连接。',
  },
}
