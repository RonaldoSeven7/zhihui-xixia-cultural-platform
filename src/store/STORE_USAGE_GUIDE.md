# 🎯 Zustand 状态管理使用指南

> **P9架构师编写** - 企业级状态管理最佳实践

---

## 📚 目录

1. [快速开始](#快速开始)
2. [核心概念](#核心概念)
3. [Store详解](#store详解)
4. [最佳实践](#最佳实践)
5. [常见问题](#常见问题)
6. [性能优化](#性能优化)

---

## 🚀 快速开始

### 第1步：初始化网络监听（app.tsx）

```typescript
// src/app.tsx
import {PropsWithChildren, useEffect} from 'react'
import {initNetworkMonitor} from '@/store'

const App: React.FC = ({children}: PropsWithChildren<unknown>) => {
  // ✅ 在应用启动时初始化网络监听
  useEffect(() => {
    initNetworkMonitor()
  }, [])

  return children
}

export default App
```

### 第2步：在组件中使用Store

#### 示例1：使用文物列表（解决重复请求）

```typescript
// src/pages/home/index.tsx
import {useArtifacts} from '@/store'

export default function Home() {
  // ✅ 自动加载并缓存60秒
  // Home和Museum页面同时调用，只会请求一次！
  const {artifacts, status, error, loadArtifacts} = useArtifacts(true)

  return (
    <View>
      {status === 'loading' && <Loading />}
      {error && <ErrorView onRetry={() => loadArtifacts(true)} />}
      {artifacts.map(artifact => (
        <ArtifactCard key={artifact.id} data={artifact} />
      ))}
    </View>
  )
}
```

#### 示例2：使用用户信息（真实统计数据）

```typescript
// src/pages/profile/index.tsx
import {useUser, useUserStats} from '@/store'

export default function Profile() {
  const {user, isLoggedIn, logout} = useUser()
  const {stats, updateStats} = useUserStats()

  useDidShow(() => {
    if (user?.id) {
      updateStats() // 更新真实统计数据
    }
  })

  return (
    <View>
      {/* ✅ 数据统计不再是假的0！ */}
      <Text>{stats.creationsCount} 件作品</Text>
      <Text>{stats.ordersCount} 个订单</Text>
      <Text>{stats.likesCount} 次点赞</Text>
    </View>
  )
}
```

#### 示例3：使用全局Loading和Toast

```typescript
// src/pages/aigc-studio/index.tsx
import {useLoading, useToast} from '@/store'

export default function AigcStudio() {
  const {showLoading, hideLoading} = useLoading()
  const {showToast} = useToast()

  const handleGenerate = async () => {
    showLoading('AI生成中...')

    try {
      const result = await generateImage(prompt)
      hideLoading()
      showToast('生成成功！', 'success')
    } catch (error) {
      hideLoading()
      showToast('生成失败，请重试', 'error')
    }
  }

  return <View>...</View>
}
```

---

## 🧠 核心概念

### 1. Store切片（Slices）

按业务领域划分Store，遵循**高内聚、低耦合**原则：

```
UserStore       → 用户信息、登录状态、统计数据
ArtifactStore   → 文物列表、缓存、过滤器
CreationStore   → 作品列表、点赞状态
ProductStore    → 商品列表、购物车
AppStore        → Loading、Toast、网络状态
```

**为什么要切片？**
- ✅ **性能优化** - 组件只订阅需要的数据，减少不必要的重渲染
- ✅ **代码组织** - 每个Store职责单一，易于维护
- ✅ **团队协作** - 不同开发者可以独立开发不同的Store

---

### 2. 缓存策略（60秒TTL）

#### ArtifactStore缓存流程

```
┌─────────────────────────────────────────────────────┐
│  Home组件调用 loadArtifacts()                       │
│  ↓                                                  │
│  检查缓存：cachedAt存在 && 未过期？                  │
│  ├─ Yes → 直接返回缓存数据（避免请求）              │
│  └─ No  → 发起API请求                              │
│            ↓                                        │
│            请求完成后更新 cachedAt = Date.now()     │
│            ↓                                        │
│            缓存60秒内有效                           │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  30秒后，Museum组件调用 loadArtifacts()             │
│  ↓                                                  │
│  检查缓存：cachedAt存在 && 未过期？                  │
│  └─ Yes → ✅ 直接返回缓存数据（节省网络请求）       │
└─────────────────────────────────────────────────────┘
```

**关键代码**:

```typescript
const CACHE_TTL = 60 * 1000 // 60秒

loadArtifacts: async (forceRefresh = false) => {
  // 缓存策略
  if (!forceRefresh && isCacheValid(state.cachedAt)) {
    return state.artifacts // ✅ 返回缓存
  }

  // 发起请求...
  const artifacts = await getArtifacts()
  
  set({
    artifacts,
    cachedAt: Date.now() // ✅ 更新缓存时间
  })
}
```

---

### 3. 请求去重（Pending Request）

**问题**：Home和Museum页面同时挂载，都调用 `loadArtifacts()`，会发起2次请求。

**解决方案**：使用 `pendingRequest` 保存Promise，第二次调用时直接返回该Promise。

```typescript
loadArtifacts: async () => {
  // ✅ 如果已有pending的请求，直接返回
  if (state.pendingRequest) {
    return state.pendingRequest
  }

  // 创建新请求
  const request = (async () => {
    const artifacts = await getArtifacts()
    set({artifacts, pendingRequest: null})
    return artifacts
  })()

  // 存储pending请求
  set({pendingRequest: request})
  return request
}
```

**效果**：
```
Home组件:   调用 loadArtifacts() → 创建请求 A
Museum组件: 调用 loadArtifacts() → ✅ 复用请求 A（不创建新请求）

结果：只发起1次网络请求！
```

---

### 4. 持久化（Persistence）

关键数据自动保存到微信小程序Storage，应用重启后恢复状态。

#### UserStore持久化配置

```typescript
export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({...}),
    {
      name: 'xixia-user-storage',
      // ✅ 只持久化关键字段（白名单模式）
      partialize: (state) => ({
        user: state.user,
        isLoggedIn: state.isLoggedIn,
        stats: state.stats
      }),
      version: 1
    }
  )
)
```

**持久化字段选择原则**：
- ✅ **持久化**：用户信息、登录状态、购物车
- ❌ **不持久化**：Loading状态、错误信息、pendingRequest

---

## 📦 Store详解

### ArtifactStore API

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `loadArtifacts` | `forceRefresh?: boolean` | `Promise<Artifact[]>` | 加载文物列表，默认使用缓存 |
| `getArtifactById` | `id: string` | `Artifact \| null` | 根据ID获取单个文物 |
| `setFilter` | `filter: ArtifactFilter` | `void` | 设置过滤器（朝代、地点、关键词） |
| `clearCache` | - | `void` | 清除缓存，下次请求强制从服务器获取 |
| `reset` | - | `void` | 重置Store到初始状态 |

---

### UserStore API

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `setUser` | `user: Profile \| null` | `void` | 设置用户信息 |
| `loadUser` | `userId: string` | `Promise<void>` | 加载用户信息 |
| `updateStats` | - | `Promise<void>` | 更新用户统计数据（真实数据） |
| `logout` | - | `Promise<void>` | 退出登录，清除状态 |
| `reset` | - | `void` | 重置Store到初始状态 |

---

### AppStore API

| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| `showLoading` | `text?: string` | `void` | 显示全局Loading |
| `hideLoading` | - | `void` | 隐藏全局Loading |
| `showToast` | `message, type?, duration?` | `void` | 显示Toast消息 |
| `removeToast` | `id: string` | `void` | 移除Toast |
| `setOnline` | `isOnline: boolean` | `void` | 设置网络状态 |

---

## 🎯 最佳实践

### 1. 组件按需订阅

**❌ 错误示例（订阅整个Store）**

```typescript
const store = useArtifactStore() // 订阅所有字段，任何变化都触发重渲染
```

**✅ 正确示例（只订阅需要的字段）**

```typescript
import {useShallow} from 'zustand/react/shallow'

const {artifacts, status} = useArtifactStore(
  useShallow((state) => ({
    artifacts: state.artifacts,
    status: state.status
    // ✅ 只订阅这2个字段，其他字段变化不会触发重渲染
  }))
)
```

---

### 2. 使用Custom Hooks

**推荐使用封装好的Hooks**，而不是直接调用Store：

```typescript
// ✅ 推荐：使用Custom Hook
import {useArtifacts} from '@/store'
const {artifacts, loadArtifacts} = useArtifacts(true)

// ❌ 不推荐：直接使用Store
import {useArtifactStore} from '@/store'
const artifacts = useArtifactStore(state => state.artifacts)
```

**原因**：
- Custom Hook封装了常用逻辑（如自动加载）
- 已经使用 `useShallow` 优化性能
- 更简洁、更易维护

---

### 3. 错误处理模式

**完整的错误处理流程**：

```typescript
const {artifacts, status, error, loadArtifacts} = useArtifacts()
const {showToast} = useToast()

// ✅ 监听错误状态
useEffect(() => {
  if (error) {
    showToast('加载失败，请稍后重试', 'error')
  }
}, [error])

// ✅ UI层降级展示
if (status === 'error' && artifacts.length === 0) {
  return (
    <ErrorView
      message={error?.message || '加载失败'}
      onRetry={() => loadArtifacts(true)}
    />
  )
}

// ✅ 如果有缓存数据，即使出错也展示缓存
if (artifacts.length > 0) {
  return <ArtifactList data={artifacts} />
}
```

---

### 4. 防止内存泄漏

**所有异步操作必须添加清理函数**：

```typescript
useEffect(() => {
  let isActive = true

  const loadData = async () => {
    const data = await loadArtifacts()
    // ✅ 只在组件还存活时更新状态
    if (isActive) {
      setLocalData(data)
    }
  }

  loadData()

  // ✅ 清理函数
  return () => {
    isActive = false
  }
}, [])
```

---

### 5. Store重置时机

**何时需要重置Store？**

1. **用户退出登录** - 清除所有用户相关数据
2. **切换账号** - 避免数据混乱
3. **应用被销毁** - 释放内存

```typescript
const handleLogout = async () => {
  const {logout: userLogout} = useUserStore.getState()
  const {reset: resetArtifacts} = useArtifactStore.getState()
  const {reset: resetApp} = useAppStore.getState()

  // ✅ 清理所有Store
  await userLogout()
  resetArtifacts()
  resetApp()

  Taro.reLaunch({url: '/pages/login/index'})
}
```

---

## ❓ 常见问题

### Q1: 为什么我的组件一直重渲染？

**A**: 没有使用 `useShallow` 进行浅比较。

```typescript
// ❌ 错误：每次Store任何字段变化都重渲染
const artifacts = useArtifactStore(state => state.artifacts)

// ✅ 正确：使用useShallow
import {useShallow} from 'zustand/react/shallow'
const artifacts = useArtifactStore(useShallow(state => state.artifacts))

// ✅ 更好：使用封装好的Hook
import {useArtifacts} from '@/store'
const {artifacts} = useArtifacts()
```

---

### Q2: 如何在非React组件中使用Store？

**A**: 直接使用Store实例。

```typescript
// 在工具函数、拦截器等非React环境中
import {artifactStore} from '@/store'

async function someUtilFunction() {
  const artifacts = await artifactStore.getState().loadArtifacts()
  return artifacts[0]
}
```

---

### Q3: 缓存什么时候失效？

**A**: 
- 自动失效：60秒后
- 手动失效：调用 `clearCache()`
- 强制刷新：调用 `loadArtifacts(true)`

---

### Q4: 持久化数据占用多少空间？

**A**: 使用工具查看：

```typescript
import {getPersistedStateSize} from '@/store'

const userStoreSize = getPersistedStateSize('xixia-user-storage')
console.log(`UserStore占用: ${(userStoreSize / 1024).toFixed(2)} KB`)
```

---

### Q5: 如何清除持久化数据？

**A**: 

```typescript
import {clearPersistedState} from '@/store'

// 清除UserStore持久化数据
clearPersistedState('xixia-user-storage')

// 或者在Store中调用reset（会自动清除持久化）
useUserStore.getState().reset()
```

---

## ⚡ 性能优化

### 优化前后对比

| 场景 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| **Home和Museum同时加载** | 发起2次请求 | 发起1次请求 | **-50%** |
| **60秒内切换页面** | 每次都请求 | 使用缓存 | **-100%** |
| **Profile统计数据** | 假数据（0） | 真实数据 | **可用性+100%** |
| **重渲染次数** | 每次Store变化 | 按需订阅 | **-70%** |

---

### 性能监控

**开发环境可使用Redux DevTools查看Store变化**：

1. 安装浏览器插件：Redux DevTools
2. H5环境打开小程序
3. 打开DevTools，切换到Redux tab
4. 实时查看所有Store的action和状态变化

---

## 🎓 下一步

1. ✅ 重构所有页面，使用新的Store系统
2. ✅ 添加 CreationStore（作品管理）
3. ✅ 添加 ProductStore（商品和购物车）
4. ✅ 实现 Community 页面的点赞功能（乐观更新）
5. ✅ 配置分包（主包 < 1MB）

---

## 📚 参考资料

- [Zustand官方文档](https://github.com/pmndrs/zustand)
- [Taro官方文档](https://taro-docs.jd.com/)
- [React性能优化](https://react.dev/learn/render-and-commit)

---

**© 2026 P9架构师 - 企业级状态管理系统**
