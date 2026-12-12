// Shared by VuePress navigation and static HTML post-processing.
export const collections = new Map([
  ['/blog/', {
    heading: '所有文章',
    title: '所有文章｜机场测评、选购指南与客户端教程',
    description: '浏览 Sell VPN 的套餐对比、单家机场测评、客户端教程和故障排查文章，按分类、标签或发布日期查找需要的资料。',
  }],
  ['/blog/tags/', {
    heading: '按标签浏览文章',
    title: '文章标签｜按客户端、设备和用途查找教程',
    description: '按 Clash、Shadowrocket、流媒体、机场优惠码等标签浏览 Sell VPN 的文章，查找同一主题下的教程和测评。',
  }],
  ['/blog/categories/', {
    heading: '按分类浏览文章',
    title: '文章分类｜选购指南、机场测评与科学上网教程',
    description: '按选购、单家测评和使用教程浏览文章。查阅套餐价格和限制，了解客户端安装、订阅更新和常见连接问题的排查步骤。',
  }],
  ['/blog/archives/', {
    heading: '文章更新归档',
    title: '文章归档｜按发布日期查找测评与教程',
    description: '按年份和月份查看 Sell VPN 发布的套餐对比、机场测评及软件教程。归档按首次发布日期排列，资料核对日期见各篇正文。',
  }],
])
