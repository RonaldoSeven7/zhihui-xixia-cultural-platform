/**
 * @file 持久化中间件
 * @description 将Store状态持久化到微信小程序Storage
 * @author P9架构师
 */

import Taro from '@tarojs/taro'
import type {StateCreator, StoreMutatorIdentifier} from 'zustand'

/**
 * 持久化配置
 */
export interface PersistOptions<T> {
  /** 存储键名 */
  name: string
  /** 需要持久化的字段列表（白名单模式） */
  partialize?: (state: T) => Partial<T>
  /** 版本号（用于迁移） */
  version?: number
  /** 迁移函数 */
  migrate?: (persistedState: unknown, version: number) => T | Promise<T>
  /** 合并策略 */
  merge?: (persistedState: unknown, currentState: T) => T
}

/**
 * 默认合并策略：深度合并
 */
function defaultMerge<T>(persistedState: unknown, currentState: T): T {
  return {
    ...currentState,
    ...(persistedState as object)
  }
}

/**
 * 持久化中间件
 * 
 * @example
 * ```typescript
 * const useUserStore = create<UserState>()(
 *   persist(
 *     (set, get) => ({ ... }),
 *     {
 *       name: 'xixia-user-storage',
 *       partialize: (state) => ({
 *         user: state.user,
 *         isLoggedIn: state.isLoggedIn
 *       })
 *     }
 *   )
 * )
 * ```
 */
export const persist = <
  T,
  Mps extends [StoreMutatorIdentifier, unknown][] = [],
  Mcs extends [StoreMutatorIdentifier, unknown][] = []
>(
  config: StateCreator<T, Mps, Mcs>,
  options: PersistOptions<T>
): StateCreator<T, Mps, Mcs> => {
  return (set, get, api) => {
    const {name, partialize, version = 0, migrate, merge = defaultMerge} = options

    // ========== 从Storage恢复状态 ==========
    const hydrateState = async () => {
      try {
        const storedValue = Taro.getStorageSync(name)

        if (!storedValue) {
          console.log(`[Persist] No persisted state found for "${name}"`)
          return
        }

        let persistedState = storedValue

        // 执行迁移
        if (migrate && persistedState.version !== version) {
          console.log(`[Persist] Migrating "${name}" from v${persistedState.version} to v${version}`)
          persistedState = await migrate(persistedState, version)
        }

        // 合并状态
        const currentState = get()
        const mergedState = merge(persistedState, currentState)

        // 更新Store
        set(mergedState as T, true)

        console.log(`[Persist] Hydrated "${name}" successfully`)
      } catch (error) {
        console.error(`[Persist] Failed to hydrate "${name}":`, error)
      }
    }

    // ========== 保存状态到Storage ==========
    const persistState = () => {
      try {
        const currentState = get()
        const stateToPersist = partialize ? partialize(currentState) : currentState

        const dataToStore = {
          ...stateToPersist,
          version,
          _timestamp: Date.now()
        }

        Taro.setStorageSync(name, dataToStore)

        console.log(`[Persist] Persisted "${name}" successfully`)
      } catch (error) {
        console.error(`[Persist] Failed to persist "${name}":`, error)
      }
    }

    // ========== 创建Store ==========
    const store = config(
      (args, replace) => {
        set(args, replace)
        // 每次状态更新后自动持久化
        persistState()
      },
      get,
      api
    )

    // ========== 初始化时恢复状态 ==========
    hydrateState()

    return store
  }
}

/**
 * 清除持久化数据
 */
export function clearPersistedState(name: string): void {
  try {
    Taro.removeStorageSync(name)
    console.log(`[Persist] Cleared "${name}"`)
  } catch (error) {
    console.error(`[Persist] Failed to clear "${name}":`, error)
  }
}

/**
 * 获取持久化数据的大小（字节）
 */
export function getPersistedStateSize(name: string): number {
  try {
    const data = Taro.getStorageSync(name)
    if (!data) return 0

    const jsonString = JSON.stringify(data)
    // 计算UTF-8编码后的字节数
    return new Blob([jsonString]).size
  } catch (error) {
    console.error(`[Persist] Failed to get size of "${name}":`, error)
    return 0
  }
}
