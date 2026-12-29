// 按「机场订阅客户端与地区」的导入菜单和配置记录标注具体客户端。
// 缺少标记表示证据不足，正文另列仅有教程或通用订阅受限的情况。
export const clientEvidence: Record<string, { clash?: boolean; shadowrocket?: boolean; note: string }> = {
  wenlianyun: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日面板提供复制订阅地址、Clash 和 Shadowrocket 等导入入口。',
  },
  jiuyun: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日面板列出 Clash 和 Shadowrocket。独享线路还需从订单领取专用订阅。',
  },
  jisucloud: {
    clash: true, shadowrocket: true,
    note: '分平台导入菜单列出 Clash、Shadowrocket 和 sing-box，可复制或扫码。',
  },
  flybit: {
    clash: true, shadowrocket: true,
    note: '12 月 9 日面板列出 Clash/Mihomo 和 Shadowrocket。部分高倍率节点需用 NodeX。',
  },
  liyun: {
    clash: true,
    note: '历史后台记录列出 Clash 系列和 sing-box。12 月 9 日可见复制和导入订阅的入口。',
  },
  andy: {
    clash: true, shadowrocket: true,
    note: '11 月 18 日第三方记录的菜单列出 iOS 的 Shadowrocket 和 macOS 的 Clash Verge。',
  },
  ssone: {
    clash: true, shadowrocket: true,
    note: '常规订阅的说明列出 Clash 系列和 Shadowrocket。试验性订阅另有协议和版本要求。',
  },
  pandacloud: {
    clash: true, shadowrocket: true,
    note: '历史导入说明列有 Clash Verge、Shadowrocket。12 月 9 日面板有复制和导入入口。',
  },
  baoyun: {
    clash: true, shadowrocket: true,
    note: '历史导入记录列出 Shadowrocket、Clash Verge 和 FlClash，12 月 9 日可见导入订阅菜单。',
  },
  lingmao: {
    note: '11 月有暂停 Clash 和 Shadowrocket 的公告。12 月 9 日未见导出入口，iOS 教程指定 Nextin。',
  },
  yinxingren: {
    note: '发布页列出一键导入选项，12 月 9 日账户内只见客户端下载。需要通用订阅时先向客服核对。',
  },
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
