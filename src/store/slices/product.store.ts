/**
 * @file Product Store - 商品与购物车状态管理
 * @description 企业级商品管理，带购物车、持久化
 * @author P9架构师
 */

import {create} from 'zustand'
import {devtools} from 'zustand/middleware'
import {getProducts} from '@/db/api'
import {persist} from '../middlewares/persistence'
import type {Product} from '@/types/database'
import type {ProductState, CartItem, RequestStatus} from '../types/store.types'

// ============================================================================
// 常量配置
// ============================================================================

/** 缓存存活时间（60秒） */
const CACHE_TTL = 60 * 1000

/** 缓存失效阈值 */
const isCacheValid = (cachedAt: number | null): boolean => {
  if (!cachedAt) return false
  return Date.now() - cachedAt < CACHE_TTL
}

// ============================================================================
// 初始状态
// ============================================================================

const initialState = {
  products: [],
  status: 'idle' as RequestStatus,
  error: null,
  cart: [],
  cachedAt: null
}

// ============================================================================
// Store 定义
// ============================================================================

/**
 * Product Store
 * 
 * 核心特性：
 * 1. ✅ 商品列表管理（带缓存）
 * 2. ✅ 购物车功能（增删改）
 * 3. ✅ 购物车持久化（自动保存）
 * 4. ✅ 库存检查
 * 5. ✅ 完整的错误处理
 */
export const useProductStore = create<ProductState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // ======================================================================
        // 加载商品列表
        // ======================================================================
        loadProducts: async (forceRefresh = false): Promise<void> => {
          const {cachedAt} = get()

          // 缓存策略
          if (!forceRefresh && isCacheValid(cachedAt)) {
            console.log('[ProductStore] Cache hit, using cached products')
            return
          }

          set({status: 'loading', error: null})

          try {
            console.log('[ProductStore] Loading products from API...')

            const products = await getProducts()

            set({
              products,
              status: 'success',
              cachedAt: Date.now(),
              error: null
            })

            console.log(`[ProductStore] Loaded ${products.length} products`)
          } catch (error) {
            console.error('[ProductStore] Failed to load products:', error)

            const errorObject = error instanceof Error ? error : new Error('加载商品失败')

            set({
              status: 'error',
              error: errorObject
            })

            throw errorObject
          }
        },

        // ======================================================================
        // 添加到购物车
        // ======================================================================
        addToCart: (productId: string, quantity = 1, customImageUrl?: string): void => {
          const {products, cart} = get()

          // 查找商品
          const product = products.find((p) => p.id === productId)

          if (!product) {
            console.error('[ProductStore] Product not found:', productId)
            return
          }

          // 检查库存
          if (product.stock_available < quantity) {
            console.warn('[ProductStore] Insufficient stock for:', productId)
            return
          }

          // 检查是否已在购物车
          const existingIndex = cart.findIndex((item) => item.productId === productId)

          if (existingIndex >= 0) {
            // 更新数量
            const newCart = [...cart]
            newCart[existingIndex] = {
              ...newCart[existingIndex],
              quantity: newCart[existingIndex].quantity + quantity,
              customImageUrl: customImageUrl || newCart[existingIndex].customImageUrl
            }

            set({cart: newCart})
            console.log('[ProductStore] Updated cart item quantity:', productId)
          } else {
            // 添加新项
            const newItem: CartItem = {
              productId,
              product,
              quantity,
              customImageUrl: customImageUrl || null
            }

            set({cart: [...cart, newItem]})
            console.log('[ProductStore] Added to cart:', productId)
          }
        },

        // ======================================================================
        // 从购物车移除
        // ======================================================================
        removeFromCart: (productId: string): void => {
          const {cart} = get()

          const newCart = cart.filter((item) => item.productId !== productId)

          set({cart: newCart})
          console.log('[ProductStore] Removed from cart:', productId)
        },

        // ======================================================================
        // 更新购物车数量
        // ======================================================================
        updateCartQuantity: (productId: string, quantity: number): void => {
          const {cart, products} = get()

          if (quantity <= 0) {
            // 数量为0，移除商品
            get().removeFromCart(productId)
            return
          }

          // 检查库存
          const product = products.find((p) => p.id === productId)
          if (product && product.stock_available < quantity) {
            console.warn('[ProductStore] Insufficient stock for quantity update:', productId)
            return
          }

          // 更新数量
          const newCart = cart.map((item) =>
            item.productId === productId ? {...item, quantity} : item
          )

          set({cart: newCart})
          console.log('[ProductStore] Updated cart quantity:', productId, quantity)
        },

        // ======================================================================
        // 清空购物车
        // ======================================================================
        clearCart: (): void => {
          set({cart: []})
          console.log('[ProductStore] Cart cleared')
        },

        // ======================================================================
        // 重置状态
        // ======================================================================
        reset: () => {
          set(initialState)
          console.log('[ProductStore] Reset to initial state')
        }
      }),
      {
        name: 'xixia-product-storage',
        // 只持久化购物车
        partialize: (state) => ({
          cart: state.cart
        }),
        version: 1
      }
    ),
    {
      name: 'ProductStore',
      enabled: process.env.NODE_ENV === 'development'
    }
  )
)

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 计算购物车总金额
 */
export function calculateCartTotal(cart: CartItem[]): number {
  return cart.reduce((total, item) => {
    return total + item.product.price * item.quantity
  }, 0)
}

/**
 * 计算购物车商品总数
 */
export function calculateCartItemCount(cart: CartItem[]): number {
  return cart.reduce((count, item) => count + item.quantity, 0)
}

// ============================================================================
// 导出Store实例
// ============================================================================

export const productStore = useProductStore
