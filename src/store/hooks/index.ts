/**
 * @file Store Hooks 统一导出
 * @description 提供优雅的Store使用方式，按需订阅
 * @author P9架构师
 */

import {useCallback, useEffect} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {useUserStore} from '../slices/user.store'
import {useArtifactStore} from '../slices/artifact.store'
import {useCreationStore} from '../slices/creation.store'
import {useProductStore} from '../slices/product.store'
import {useAppStore} from '../slices/app.store'
import type {Artifact, Creation, Product} from '@/types/database'
import type {CartItem} from '../types/store.types'

// ============================================================================
// User Hooks
// ============================================================================

/**
 * 使用用户信息
 * 
 * @example
 * ```typescript
 * const {user, isLoggedIn, loadUser} = useUser()
 * 
 * useEffect(() => {
 *   if (userId) loadUser(userId)
 * }, [userId])
 * ```
 */
export function useUser() {
  return useUserStore(
    useShallow((state) => ({
      user: state.user,
      isLoggedIn: state.isLoggedIn,
      loginStatus: state.loginStatus,
      loadUser: state.loadUser,
      logout: state.logout
    }))
  )
}

/**
 * 使用用户统计数据
 * 
 * @example
 * ```typescript
 * const {stats, updateStats} = useUserStats()
 * 
 * // 数据统计不再是假的0！
 * <Text>{stats.creationsCount}</Text>
 * ```
 */
export function useUserStats() {
  return useUserStore(
    useShallow((state) => ({
      stats: state.stats,
      statsStatus: state.statsStatus,
      updateStats: state.updateStats
    }))
  )
}

// ============================================================================
// Artifact Hooks
// ============================================================================

/**
 * 使用文物列表（带自动加载）
 * 
 * @param autoLoad - 是否自动加载
 * 
 * @example
 * ```typescript
 * const {artifacts, status, loadArtifacts} = useArtifacts(true)
 * 
 * // 自动缓存，多个组件调用只请求一次！
 * ```
 */
export function useArtifacts(autoLoad = false) {
  const store = useArtifactStore(
    useShallow((state) => ({
      artifacts: state.artifacts,
      status: state.status,
      error: state.error,
      cachedAt: state.cachedAt,
      loadArtifacts: state.loadArtifacts,
      clearCache: state.clearCache
    }))
  )

  // 自动加载
  useEffect(() => {
    if (autoLoad) {
      store.loadArtifacts()
    }
  }, [autoLoad])

  return store
}

/**
 * 使用单个文物
 * 
 * @param artifactId - 文物ID
 * 
 * @example
 * ```typescript
 * const artifact = useArtifact('artifact-123')
 * 
 * if (!artifact) {
 *   return <NotFound />
 * }
 * ```
 */
export function useArtifact(artifactId: string): Artifact | null {
  return useArtifactStore((state) => state.getArtifactById(artifactId))
}

/**
 * 使用文物过滤器
 * 
 * @example
 * ```typescript
 * const {filter, setFilter} = useArtifactFilter()
 * 
 * <Input onChange={(e) => setFilter({keyword: e.detail.value})} />
 * ```
 */
export function useArtifactFilter() {
  return useArtifactStore(
    useShallow((state) => ({
      filter: state.filter,
      setFilter: state.setFilter
    }))
  )
}

// ============================================================================
// App Hooks
// ============================================================================

/**
 * 使用全局Loading
 * 
 * @example
 * ```typescript
 * const {showLoading, hideLoading} = useLoading()
 * 
 * async function handleSubmit() {
 *   showLoading('提交中...')
 *   await submitForm()
 *   hideLoading()
 * }
 * ```
 */
export function useLoading() {
  return useAppStore(
    useShallow((state) => ({
      isLoading: state.isLoading,
      loadingText: state.loadingText,
      showLoading: state.showLoading,
      hideLoading: state.hideLoading
    }))
  )
}

/**
 * 使用Toast消息
 * 
 * @example
 * ```typescript
 * const {showToast} = useToast()
 * 
 * showToast('操作成功', 'success')
 * showToast('操作失败', 'error', 3000)
 * ```
 */
export function useToast() {
  return useAppStore(
    useShallow((state) => ({
      toasts: state.toasts,
      showToast: state.showToast,
      removeToast: state.removeToast
    }))
  )
}

/**
 * 使用网络状态
 * 
 * @example
 * ```typescript
 * const {isOnline} = useNetworkStatus()
 * 
 * if (!isOnline) {
 *   return <OfflineNotice />
 * }
 * ```
 */
export function useNetworkStatus() {
  return useAppStore(
    useShallow((state) => ({
      isOnline: state.isOnline,
      setOnline: state.setOnline
    }))
  )
}

// ============================================================================
// 组合Hooks（高级用法）
// ============================================================================

/**
 * 使用文物列表（带Loading和Error处理）
 * 
 * @example
 * ```typescript
 * const {artifacts, loading, error, refetch} = useArtifactsWithStatus()
 * 
 * if (loading) return <Loading />
 * if (error) return <Error message={error.message} onRetry={refetch} />
 * 
 * return <ArtifactList data={artifacts} />
 * ```
 */
export function useArtifactsWithStatus() {
  const {artifacts, status, error, loadArtifacts} = useArtifacts(true)

  const refetch = useCallback(() => {
    return loadArtifacts(true) // 强制刷新
  }, [loadArtifacts])

  return {
    artifacts,
    loading: status === 'loading',
    error,
    refetch
  }
}

// ============================================================================
// Creation Hooks
// ============================================================================

/**
 * 使用公开作品列表
 * 
 * @param autoLoad - 是否自动加载
 * 
 * @example
 * ```typescript
 * const {creations, status, loadMore} = usePublicCreations(true)
 * 
 * // 加载更多
 * <Button onClick={loadMore}>加载更多</Button>
 * ```
 */
export function usePublicCreations(autoLoad = false) {
  const store = useCreationStore(
    useShallow((state) => ({
      creations: state.publicCreations.items,
      status: state.publicCreations.status,
      error: state.publicCreations.error,
      hasMore: state.publicCreations.pagination.hasMore,
      page: state.publicCreations.pagination.page,
      loadPublicCreations: state.loadPublicCreations
    }))
  )

  // 自动加载
  useEffect(() => {
    if (autoLoad) {
      store.loadPublicCreations(1)
    }
  }, [autoLoad])

  // 加载更多
  const loadMore = useCallback(() => {
    if (store.hasMore && store.status !== 'loading') {
      store.loadPublicCreations(store.page + 1)
    }
  }, [store.hasMore, store.status, store.page])

  return {
    ...store,
    loadMore
  }
}

/**
 * 使用用户作品列表
 * 
 * @param userId - 用户ID
 * 
 * @example
 * ```typescript
 * const {creations, status} = useUserCreations(userId)
 * ```
 */
export function useUserCreations(userId: string) {
  const store = useCreationStore(
    useShallow((state) => ({
      creations: state.userCreations.items,
      status: state.userCreations.status,
      error: state.userCreations.error,
      loadUserCreations: state.loadUserCreations
    }))
  )

  useEffect(() => {
    if (userId) {
      store.loadUserCreations(userId)
    }
  }, [userId])

  return store
}

/**
 * 使用点赞功能
 * 
 * @example
 * ```typescript
 * const {isLiked, toggleLike} = useCreationLike(creationId)
 * 
 * <Button onClick={toggleLike}>
 *   {isLiked ? '已点赞' : '点赞'}
 * </Button>
 * ```
 */
export function useCreationLike(creationId: string) {
  const store = useCreationStore(
    useShallow((state) => ({
      isLiked: state.isLiked(creationId),
      likeCreation: state.likeCreation,
      unlikeCreation: state.unlikeCreation
    }))
  )

  const toggleLike = useCallback(() => {
    if (store.isLiked) {
      store.unlikeCreation(creationId)
    } else {
      store.likeCreation(creationId)
    }
  }, [store.isLiked, creationId])

  return {
    isLiked: store.isLiked,
    toggleLike
  }
}

// ============================================================================
// Product Hooks
// ============================================================================

/**
 * 使用商品列表
 * 
 * @param autoLoad - 是否自动加载
 * 
 * @example
 * ```typescript
 * const {products, status} = useProducts(true)
 * ```
 */
export function useProducts(autoLoad = false) {
  const store = useProductStore(
    useShallow((state) => ({
      products: state.products,
      status: state.status,
      error: state.error,
      loadProducts: state.loadProducts
    }))
  )

  useEffect(() => {
    if (autoLoad) {
      store.loadProducts()
    }
  }, [autoLoad])

  return store
}

/**
 * 使用购物车
 * 
 * @example
 * ```typescript
 * const {cart, itemCount, total, addToCart} = useCart()
 * 
 * <Text>购物车：{itemCount}件商品</Text>
 * <Text>总计：¥{total}</Text>
 * ```
 */
export function useCart() {
  const store = useProductStore(
    useShallow((state) => ({
      cart: state.cart,
      addToCart: state.addToCart,
      removeFromCart: state.removeFromCart,
      updateCartQuantity: state.updateCartQuantity,
      clearCart: state.clearCart
    }))
  )

  // 计算购物车总数和总金额
  const itemCount = store.cart.reduce((count, item) => count + item.quantity, 0)
  const total = store.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return {
    ...store,
    itemCount,
    total
  }
}
