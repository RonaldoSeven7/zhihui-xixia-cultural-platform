/**
 * @file App Store - 全局应用状态
 * @description 管理Loading、Toast、网络状态等全局UI状态
 * @author P9架构师
 */

import {create} from 'zustand'
import {devtools} from 'zustand/middleware'
import Taro from '@tarojs/taro'
import type {AppState, ToastType} from '../types/store.types'

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 生成唯一ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

// ============================================================================
// 初始状态
// ============================================================================

const initialState = {
  isLoading: false,
  loadingText: '加载中...',
  toasts: [],
  isOnline: true,
  version: '1.0.0'
}

// ============================================================================
// Store 定义
// ============================================================================

/**
 * App Store
 * 
 * 核心特性：
 * 1. ✅ 全局Loading管理 - 统一的加载状态
 * 2. ✅ Toast消息队列 - 支持多条消息
 * 3. ✅ 网络状态监听 - 实时监测网络变化
 * 4. ✅ 版本管理 - 支持版本更新提示
 */
export const useAppStore = create<AppState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // ========================================================================
      // 显示全局Loading
      // ========================================================================
      showLoading: (text = '加载中...') => {
        set({isLoading: true, loadingText: text})
        
        Taro.showLoading({
          title: text,
          mask: true
        })

        console.log(`[AppStore] Loading shown: ${text}`)
      },

      // ========================================================================
      // 隐藏全局Loading
      // ========================================================================
      hideLoading: () => {
        if (!get().isLoading) {
          return
        }

        set({isLoading: false})

        Taro.hideLoading()

        console.log('[AppStore] Loading hidden')
      },

      // ========================================================================
      // 显示Toast消息
      // ========================================================================
      showToast: (message: string, type: ToastType = 'info', duration = 2000) => {
        const toast = {
          id: generateId(),
          type,
          message,
          duration
        }

        set((state) => ({
          toasts: [...state.toasts, toast]
        }))

        // 映射Toast类型到Taro图标
        const iconMap: Record<ToastType, keyof Taro.showToast.Icon> = {
          success: 'success',
          error: 'error',
          warning: 'none',
          info: 'none'
        }

        Taro.showToast({
          title: message,
          icon: iconMap[type],
          duration
        })

        // 自动移除Toast
        setTimeout(() => {
          get().removeToast(toast.id)
        }, duration)

        console.log(`[AppStore] Toast shown: [${type}] ${message}`)
      },

      // ========================================================================
      // 移除Toast
      // ========================================================================
      removeToast: (id: string) => {
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id)
        }))

        console.log(`[AppStore] Toast removed: ${id}`)
      },

      // ========================================================================
      // 设置网络状态
      // ========================================================================
      setOnline: (isOnline: boolean) => {
        const prevStatus = get().isOnline

        set({isOnline})

        // 网络状态变化时提示用户
        if (prevStatus !== isOnline) {
          if (!isOnline) {
            Taro.showToast({
              title: '网络连接已断开',
              icon: 'none',
              duration: 2000
            })
          } else {
            Taro.showToast({
              title: '网络已恢复',
              icon: 'success',
              duration: 2000
            })
          }
        }

        console.log(`[AppStore] Network status: ${isOnline ? 'online' : 'offline'}`)
      },

      // ========================================================================
      // 重置状态
      // ========================================================================
      reset: () => {
        // 隐藏所有Toast
        Taro.hideToast()
        Taro.hideLoading()

        set(initialState)
        console.log('[AppStore] Reset to initial state')
      }
    }),
    {
      name: 'AppStore',
      enabled: process.env.NODE_ENV === 'development'
    }
  )
)

// ============================================================================
// 网络状态监听（自动初始化）
// ============================================================================

/**
 * 初始化网络状态监听
 * 在App入口调用一次即可
 */
export function initNetworkMonitor(): void {
  // 监听网络状态变化
  Taro.onNetworkStatusChange((res) => {
    useAppStore.getState().setOnline(res.isConnected)
  })

  // 获取初始网络状态
  Taro.getNetworkType({
    success: (res) => {
      const isOnline = res.networkType !== 'none'
      useAppStore.getState().setOnline(isOnline)
    }
  })

  console.log('[AppStore] Network monitor initialized')
}

// ============================================================================
// 导出Store实例
// ============================================================================

export const appStore = useAppStore
