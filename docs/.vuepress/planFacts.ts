export interface PlanFact {
  price: string | null
  cycle: 'monthly' | 'once' | 'unknown'
  gb: number | null
  tier: string
  verified: string
  limit: string
  couponState: 'none' | 'passed' | 'rejected' | 'expired' | 'unverified'
  devices?: number | 'unlimited'
  rate?: number
  rateNote?: string
  sample?: string
}

// 键对应 data/airports.json 的 id。原价、周期、标称额度和验券结果均指同一档。
// verified 取单评中该档价格的资料日期，不随入口检测或文章修订刷新。
// sample 是主文引用的第三方线路样本，不能据此认定测速账号购买了此档。
export const planFacts: Record<string, PlanFact> = {
  wangjikuai: {
    price: '6.80', cycle: 'once', gb: 20, tier: '试用套餐', verified: '2026-11-04',
    limit: '总量用完为止，5 倍线路约可传 4GB', couponState: 'none',
    devices: 'unlimited', rate: 1, rateNote: '仅按 1 倍线路估算，另有 2、3、5 倍线路',
    sample: 'https://jichangceshi.com/posts/wangjikuaiche',
  },
  xxyun: {
    price: '9.99', cycle: 'monthly', gb: 100, tier: '初级', verified: '2026-11-08',
    limit: '新客券限用一次，当次预览 ¥8.99', couponState: 'passed',
    sample: 'https://jichangceshi.com/posts/xxyun',
  },
  xiaomingcloud: {
    price: '5', cycle: 'monthly', gb: 200, tier: '200GB 月付', verified: '2026-11-20',
    limit: '旧卡标 3 台，12 月 8 日站长确认不限', couponState: 'none',
    devices: 'unlimited', rate: 1, rateNote: '仅按已记录的 1 倍节点估算',
  },
  jisu123: {
    price: '15.99', cycle: 'monthly', gb: 1200, tier: '1200G 常规月付', verified: '2026-11-17',
    limit: '同时限 3 台，超限可能掉线', couponState: 'passed',
    devices: 3, rate: 6, rateNote: '按商品卡的 6 倍扣量估算',
  },
  xinghuayun: {
    price: '3', cycle: 'monthly', gb: 200, tier: '轻量版', verified: '2026-11-30',
    limit: '限 2 台，轻量版实际扣量待测', couponState: 'none', devices: 2,
  },
  kuaili: {
    price: '15', cycle: 'monthly', gb: 50, tier: '月狸月付小套餐', verified: '2026-11-14',
    limit: '每 30 天刷新，提前重置另收费', couponState: 'passed',
    devices: 'unlimited', rate: 1, rateNote: '套餐页标注全节点 1 倍',
    sample: 'https://jichangv.world/jichang/kuaili/',
  },
  guangsucloud: {
    price: '17', cycle: 'monthly', gb: 110, tier: '极速版', verified: '2026-08-02',
    limit: '每 30 天刷新，新人折扣未验', couponState: 'unverified',
  },
  sujie: {
    price: '15', cycle: 'monthly', gb: 50, tier: '单月试用', verified: '2026-08-02',
    limit: '试用档能否用首单券待核', couponState: 'unverified', devices: 'unlimited',
  },
  edgenova: {
    price: '15', cycle: 'monthly', gb: 50, tier: '限时体验月付小包', verified: '2026-08-02',
    limit: '限时体验，常规标准档另计', couponState: 'unverified', devices: 'unlimited',
  },
  shunyun: {
    price: '20', cycle: 'monthly', gb: 160, tier: '行者', verified: '2026-04',
    limit: '每月重置，部分线路扣量较高', couponState: 'unverified',
  },
  quanqiuyun: {
    price: '20', cycle: 'monthly', gb: 120, tier: '入门方案', verified: '2026-08-02',
    limit: '续费能否继续打折待核', couponState: 'unverified',
  },
  weituyun: {
    price: '19.90', cycle: 'monthly', gb: 150, tier: '普通版', verified: '2026-08-02',
    limit: '节假日低价档仅 100GB，另核库存', couponState: 'unverified',
  },
  u1s1: {
    price: '24.50', cycle: 'monthly', gb: 150, tier: '普通人真够了包', verified: '2026-12-03',
    limit: '12 月验券预览 ¥19.60，8 月旧档仅有 120GB', couponState: 'passed',
  },
  wuyou: {
    price: '19', cycle: 'monthly', gb: 100, tier: '舒心链接', verified: '2026-08-03',
    limit: '同容量不限时包另售，首单折扣待核', couponState: 'unverified',
  },
  firefly: {
    price: '25', cycle: 'monthly', gb: 150, tier: 'Firefly Lite', verified: '2026-08-03',
    limit: '不限设备为商家标注，并发待测', couponState: 'unverified', devices: 'unlimited',
  },
  chongshangyunxiao: {
    price: '5', cycle: 'monthly', gb: 80, tier: '入门试用', verified: '2026-03',
    limit: '试用期 30 天，现价待核', couponState: 'none',
  },
  cocoduck: {
    price: '17', cycle: 'monthly', gb: 100, tier: '个人', verified: '2026-08-03',
    limit: '加购 50GB 另付 ¥10', couponState: 'none',
  },
  '99ba': {
    price: null, cycle: 'unknown', gb: null, tier: '入门套餐', verified: '日期待核',
    limit: '旧资料未写明周期，暂不参与比价', couponState: 'none',
  },
  shandianshu: {
    price: '15', cycle: 'monthly', gb: 50, tier: '限时版', verified: '2026-11-05',
    limit: '公告排除限时版，性价版另计', couponState: 'rejected', devices: 'unlimited',
  },
  dalaoyun: {
    price: '15', cycle: 'monthly', gb: 50, tier: '福云限时版', verified: '2026-11-07',
    limit: '福云未通过，财云 100GB 当次可用券', couponState: 'rejected',
    sample: 'https://jichangceshi.com/posts/dalaoyun',
  },
  liulianyun: {
    price: '15', cycle: 'monthly', gb: 50, tier: '榴莲皮', verified: '2026-11-07',
    limit: '榴莲皮未通过，优惠报价对应小榴莲', couponState: 'rejected',
    sample: 'https://jichangceshi.com/posts/liulianyun',
  },
  huanqiuti: {
    price: '15', cycle: 'monthly', gb: 60, tier: '微享', verified: '2026-11-07',
    limit: '微享验券未通过，活动截至 11 月 30 日', couponState: 'expired',
  },
  shanshuiyun: {
    price: '12', cycle: 'monthly', gb: 100, tier: '琴', verified: '2026-11-12',
    limit: '次月购买日重置，续费折扣待核', couponState: 'passed',
  },
  yunjiexian: {
    price: '19.88', cycle: 'monthly', gb: 130, tier: '轻云基础版', verified: '2026-11-05',
    limit: '仅新客首单一次，年付小包未通过', couponState: 'passed', devices: 'unlimited',
  },
  shenxing: {
    price: '19.88', cycle: 'monthly', gb: 100, tier: '性价包', verified: '2026-11-07',
    limit: '新客折扣，多台设备共用月额度', couponState: 'passed', devices: 'unlimited',
  },
  guangnianti: {
    price: '18', cycle: 'monthly', gb: 110, tier: '入门版', verified: '2026-11-12',
    limit: '常规套餐使用官方客户端，续费折扣待核', couponState: 'passed',
  },
  andy: {
    price: '5', cycle: 'monthly', gb: 100, tier: '100GB 月付', verified: '2026-11-18',
    limit: '限 2 台，提前续费要等下个账单日才恢复流量', couponState: 'passed', devices: 2,
  },
  baoyun: {
    price: '4', cycle: 'monthly', gb: 200, tier: '福宝', verified: '2026-11-16',
    limit: '限 2 台，全程按 2 倍扣量约可传 100GB', couponState: 'passed',
    devices: 2, rate: 2, rateNote: '按 11 月 16 日五个地区的线路标注估算',
  },
  jisucloud: {
    price: '30', cycle: 'monthly', gb: 1000, tier: '1000GB 常规月付', verified: '2026-11-18',
    limit: '限 3 台，另售的 200GB 新人体验档不能续购', couponState: 'passed', devices: 3,
  },
  jinyun: {
    price: '6', cycle: 'monthly', gb: 50, tier: '50GB 常规月付', verified: '2026-11-15',
    limit: '每月重置，商店提示不支持退款', couponState: 'passed',
  },
  jiuyun: {
    price: '6', cycle: 'monthly', gb: 150, tier: '招财', verified: '2026-11-16',
    limit: '限 3 台，换购会覆盖原到期日和剩余流量', couponState: 'passed',
    devices: 3, rate: 2, rateNote: '按 11 月 16 日的 30 条地区线路估算，新增线路倍率待核',
  },
  liyun: {
    price: '5', cycle: 'monthly', gb: 100, tier: '小鲤', verified: '2026-11-15',
    limit: '限 2 台，输入新人码后订单仍显示 ¥5', couponState: 'unverified', devices: 2,
  },
  miaomiaoyun: {
    price: '9', cycle: 'monthly', gb: 128, tier: '探花', verified: '2026-11-14',
    limit: '同时在线限 3 台，续费能否继续用券待核', couponState: 'passed', devices: 3,
  },
  wenlianyun: {
    price: '8', cycle: 'monthly', gb: 100, tier: '100GB 月付', verified: '2026-11-15',
    limit: '每月购买日重置，填码后确认窗口仍显示 ¥8', couponState: 'unverified', devices: 3,
  },
  pandacloud: {
    price: '6', cycle: 'monthly', gb: 300, tier: '300GB 月付', verified: '2026-11-16',
    limit: '同时在线限 3 台，按订单日重置，余量不结转', couponState: 'passed', devices: 3,
  },
  'yihao-one': {
    price: '7', cycle: 'monthly', gb: 100, tier: '100GB 月付', verified: '2026-11-15',
    limit: '商品卡标 3 台，128GB 特惠需一次付三个月', couponState: 'unverified', devices: 3,
  },
  flybit: {
    price: '22', cycle: 'monthly', gb: 192, tier: '日常', verified: '2026-03',
    limit: '128GB 入门档有两种报价，本表列日常档，设备上限待核', couponState: 'unverified',
  },
  ssone: {
    price: '10', cycle: 'monthly', gb: 60, tier: '入门', verified: '2026-08-05',
    limit: '入门档有效期 30 天，设备上限及扣量倍率待核', couponState: 'none',
  },
}

// Other purchase options are separate products. Never inherit a monthly discount or device limit.
type TrafficPack = Omit<PlanFact, 'cycle' | 'price' | 'gb'> & {
  price: string
  gb: number
  code: string
  coupon: string
  evidence: string
}
export const trafficPacks: Record<string, TrafficPack> = {
  xxyun: {
    tier: '500GB 不限时包', price: '66.66', gb: 500, verified: '2026-11-09',
    limit: '官方客户端或专用插件，续买后余额处理待核',
    code: 'xxyun', coupon: 'xxyun（新人限用一次，当次 ¥59.99）', couponState: 'passed',
    evidence: '第三方核对两档不限时包，2888GB 档另售 ¥199',
  },
  xiaomingcloud: {
    tier: '200GB 一次付', price: '20', gb: 200, verified: '2026-11-20',
    limit: '商品名标 365 天，共 200GB，商品卡标 3 台', devices: 3,
    code: '', coupon: '按原价比较', couponState: 'none',
    evidence: '来自一次付商品卡，月付不限台数的答复不适用于这档',
  },
  wuyou: {
    tier: '100GB 不限时包', price: '108', gb: 100, verified: '2026-08-03',
    limit: '用完为止，换套餐后的剩余流量规则待核',
    code: 'wuyou666', coupon: 'wuyou666（新人优惠与限时活动能否叠加待核）', couponState: 'unverified',
    evidence: '8 月商品记录，300GB 不限时包另售 ¥298',
  },
  shanshuiyun: {
    tier: '128G 福利包', price: '39.90', gb: 128, verified: '2026-11-12',
    limit: '365 天合计 128GB，按商店与结算页期限计算',
    code: '2026888', coupon: '2026888（当次 ¥31.92）', couponState: 'passed',
    evidence: '既有账户与结算页期限显示不一致，另有 ¥99 的梅兰不限时包',
  },
  u1s1: {
    tier: '288GB 不限时包', price: '168', gb: 288, verified: '2026-12-03',
    limit: '一次付清，总量 288GB，不按月刷新',
    code: 'u1s1', coupon: 'u1s1（本档未通过，常规月付曾通过）', couponState: 'rejected',
    evidence: '第三方核对商品说明和确认页，商品卡的通用栏名容易引起误会',
  },
}
