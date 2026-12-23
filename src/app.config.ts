// ============================================================================
// 主包页面（TabBar）- 必须保留在主包以保证启动速度
// ============================================================================
const pages = [
  'pages/home/index',
  'pages/aigc-studio/index',
  'pages/museum/index',
  'pages/diy-shop/index',
  'pages/profile/index'
]

// ============================================================================
// 分包配置 - 按需加载，优化主包体积
// ============================================================================
const subpackages = [
  {
    root: 'subpackages/detail',
    name: 'detail',
    pages: [
      'pages/artifact-detail/index',
      'pages/creation-detail/index',
      'pages/product-detail/index',
      'pages/order-detail/index'
    ]
  },
  {
    root: 'subpackages/user',
    name: 'user',
    pages: [
      'pages/login/index',
      'pages/my-creations/index',
      'pages/orders/index',
      'pages/community/index'
    ]
  },
  {
    root: 'subpackages/admin',
    name: 'admin',
    pages: ['pages/admin-refunds/index']
  }
]

// ============================================================================
// 预加载规则 - 提升用户体验
// ============================================================================
const preloadRule = {
  // 首页预加载detail包（用户可能会查看文物详情）
  'pages/home/index': {
    network: 'all',
    packages: ['detail']
  },
  // Profile预加载user包（查看我的作品、订单）
  'pages/profile/index': {
    network: 'all',
    packages: ['user']
  },
  // 博物馆预加载detail包（查看文物详情）
  'pages/museum/index': {
    network: 'all',
    packages: ['detail']
  },
  // 商城预加载detail包（查看商品详情）
  'pages/diy-shop/index': {
    network: 'all',
    packages: ['detail']
  }
}

export default defineAppConfig({
  pages,
  subpackages,
  preloadRule,
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#C86F45',
    navigationBarTitleText: '智绘西夏',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F5F7'
  },
  tabBar: {
    color: '#8E8E93',
    selectedColor: '#C86F45',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: './assets/images/unselected/home.png',
        selectedIconPath: './assets/images/selected/home.png'
      },
      {
        pagePath: 'pages/aigc-studio/index',
        text: '灵境',
        iconPath: './assets/images/unselected/aigc.png',
        selectedIconPath: './assets/images/selected/aigc.png'
      },
      {
        pagePath: 'pages/museum/index',
        text: '全息',
        iconPath: './assets/images/unselected/museum.png',
        selectedIconPath: './assets/images/selected/museum.png'
      },
      {
        pagePath: 'pages/diy-shop/index',
        text: '文创',
        iconPath: './assets/images/unselected/shop.png',
        selectedIconPath: './assets/images/selected/shop.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/images/unselected/profile.png',
        selectedIconPath: './assets/images/selected/profile.png'
      }
    ]
  },
  permission: {
    'scope.userLocation': {
      desc: '您的位置信息将用于查找附近的西夏文化景点'
    }
  },
  requiredPrivateInfos: ['getLocation']
})
