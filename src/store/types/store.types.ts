/**
 * @file Store 类型定义
 * @description 企业级状态管理类型系统，确保类型安全
 */

import type {Artifact, Creation, Product, Profile} from '@/types/database'

// ============================================================================
// 通用类型
// ============================================================================

/**
 * 请求状态枚举
 */
export enum RequestStatus {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error'
}

/**
 * 缓存条目（带TTL）
 */
export interface CacheEntry<T> {
  /** 缓存的数据 */
  data: T
  /** 缓存时间戳（毫秒） */
  timestamp: number
  /** 存活时间（毫秒） */
  ttl: number
  /** 缓存键 */
  key: string
}

/**
 * 分页元数据
 */
export interface PaginationMeta {
  /** 当前页码（从1开始） */
  page: number
  /** 每页数量 */
  pageSize: number
  /** 总数量 */
  total: number
  /** 是否有更多数据 */
  hasMore: boolean
}

/**
 * 列表状态（带分页）
 */
export interface ListState<T> {
  /** 数据列表 */
  items: T[]
  /** 加载状态 */
  status: RequestStatus
  /** 错误信息 */
  error: Error | null
  /** 分页元数据 */
  pagination: PaginationMeta
  /** 最后更新时间 */
  lastUpdated: number | null
}

// ============================================================================
// User Store 类型
// ============================================================================

/**
 * 用户统计数据
 */
export interface UserStats {
  /** AI创作数量 */
  creationsCount: number
  /** 订单数量 */
  ordersCount: number
  /** 获赞数量 */
  likesCount: number
  /** 收藏数量 */
  collectionsCount: number
}

/**
 * 用户状态
 */
export interface UserState {
  // ========== 状态数据 ==========
  /** 当前用户信息 */
  user: Profile | null
  /** 是否已登录 */
  isLoggedIn: boolean
  /** 登录状态 */
  loginStatus: RequestStatus
  /** 用户统计数据 */
  stats: UserStats
  /** 统计数据加载状态 */
  statsStatus: RequestStatus

  // ========== Actions ==========
  /** 设置用户信息 */
  setUser: (user: Profile | null) => void
  /** 加载用户信息 */
  loadUser: (userId: string) => Promise<void>
  /** 更新用户统计 */
  updateStats: () => Promise<void>
  /** 退出登录 */
  logout: () => Promise<void>
  /** 重置状态 */
  reset: () => void
}

// ============================================================================
// Artifact Store 类型
// ============================================================================

/**
 * 文物过滤器
 */
export interface ArtifactFilter {
  /** 朝代筛选 */
  dynasty?: string
  /** 地点筛选 */
  location?: string
  /** 关键词搜索 */
  keyword?: string
}

/**
 * 文物状态
 */
export interface ArtifactState {
  // ========== 状态数据 ==========
  /** 文物列表 */
  artifacts: Artifact[]
  /** 加载状态 */
  status: RequestStatus
  /** 错误信息 */
  error: Error | null
  /** 缓存时间戳 */
  cachedAt: number | null
  /** 当前过滤器 */
  filter: ArtifactFilter
  /** 正在进行的请求（用于去重） */
  pendingRequest: Promise<Artifact[]> | null

  // ========== Actions ==========
  /** 加载文物列表（带缓存） */
  loadArtifacts: (forceRefresh?: boolean) => Promise<Artifact[]>
  /** 根据ID获取文物 */
  getArtifactById: (id: string) => Artifact | null
  /** 设置过滤器 */
  setFilter: (filter: ArtifactFilter) => void
  /** 清除缓存 */
  clearCache: () => void
  /** 重置状态 */
  reset: () => void
}

// ============================================================================
// Creation Store 类型
// ============================================================================

/**
 * 作品状态
 */
export interface CreationState {
  // ========== 状态数据 ==========
  /** 公开作品列表 */
  publicCreations: ListState<Creation>
  /** 用户作品列表 */
  userCreations: ListState<Creation>
  /** 点赞的作品ID集合（用于快速查询） */
  likedCreationIds: Set<string>

  // ========== Actions ==========
  /** 加载公开作品 */
  loadPublicCreations: (page?: number, forceRefresh?: boolean) => Promise<void>
  /** 加载用户作品 */
  loadUserCreations: (userId: string, forceRefresh?: boolean) => Promise<void>
  /** 点赞作品（乐观更新） */
  likeCreation: (creationId: string) => Promise<void>
  /** 取消点赞 */
  unlikeCreation: (creationId: string) => Promise<void>
  /** 检查是否已点赞 */
  isLiked: (creationId: string) => boolean
  /** 重置状态 */
  reset: () => void
}

// ============================================================================
// Product Store 类型
// ============================================================================

/**
 * 购物车项
 */
export interface CartItem {
  /** 商品ID */
  productId: string
  /** 商品快照 */
  product: Product
  /** 数量 */
  quantity: number
  /** 自定义图片URL */
  customImageUrl: string | null
}

/**
 * 商品状态
 */
export interface ProductState {
  // ========== 状态数据 ==========
  /** 商品列表 */
  products: Product[]
  /** 加载状态 */
  status: RequestStatus
  /** 错误信息 */
  error: Error | null
  /** 购物车 */
  cart: CartItem[]
  /** 缓存时间戳 */
  cachedAt: number | null

  // ========== Actions ==========
  /** 加载商品列表 */
  loadProducts: (forceRefresh?: boolean) => Promise<void>
  /** 添加到购物车 */
  addToCart: (productId: string, quantity?: number, customImageUrl?: string) => void
  /** 从购物车移除 */
  removeFromCart: (productId: string) => void
  /** 更新购物车数量 */
  updateCartQuantity: (productId: string, quantity: number) => void
  /** 清空购物车 */
  clearCart: () => void
  /** 重置状态 */
  reset: () => void
}

// ============================================================================
// App Store 类型
// ============================================================================

/**
 * Toast消息类型
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info'

/**
 * Toast消息
 */
export interface ToastMessage {
  id: string
  type: ToastType
  message: string
  duration?: number
}

/**
 * 应用全局状态
 */
export interface AppState {
  // ========== 状态数据 ==========
  /** 全局加载状态 */
  isLoading: boolean
  /** 加载文本 */
  loadingText: string
  /** Toast消息队列 */
  toasts: ToastMessage[]
  /** 网络状态 */
  isOnline: boolean
  /** 应用版本 */
  version: string

  // ========== Actions ==========
  /** 显示加载 */
  showLoading: (text?: string) => void
  /** 隐藏加载 */
  hideLoading: () => void
  /** 显示Toast */
  showToast: (message: string, type?: ToastType, duration?: number) => void
  /** 移除Toast */
  removeToast: (id: string) => void
  /** 设置网络状态 */
  setOnline: (isOnline: boolean) => void
  /** 重置状态 */
  reset: () => void
}
