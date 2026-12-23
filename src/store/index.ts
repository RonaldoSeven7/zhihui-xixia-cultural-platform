/**
 * @file Store 统一导出入口
 * @description P9级企业架构状态管理系统
 * @author P9架构师
 */

// ============================================================================
// Stores
// ============================================================================

export {useUserStore, userStore} from './slices/user.store'
export {useArtifactStore, artifactStore} from './slices/artifact.store'
export {useCreationStore, creationStore} from './slices/creation.store'
export {useProductStore, productStore, calculateCartTotal, calculateCartItemCount} from './slices/product.store'
export {useAppStore, appStore, initNetworkMonitor} from './slices/app.store'

// ============================================================================
// Custom Hooks
// ============================================================================

export {
  // User Hooks
  useUser,
  useUserStats,
  // Artifact Hooks
  useArtifacts,
  useArtifact,
  useArtifactFilter,
  useArtifactsWithStatus,
  // Creation Hooks
  usePublicCreations,
  useUserCreations,
  useCreationLike,
  // Product Hooks
  useProducts,
  useCart,
  // App Hooks
  useLoading,
  useToast,
  useNetworkStatus
} from './hooks'

// ============================================================================
// Types
// ============================================================================

export type {
  // State Types
  UserState,
  ArtifactState,
  CreationState,
  ProductState,
  AppState,
  // Utility Types
  RequestStatus,
  CacheEntry,
  PaginationMeta,
  ListState,
  UserStats,
  ArtifactFilter,
  CartItem,
  ToastType,
  ToastMessage
} from './types/store.types'

// ============================================================================
// Middlewares
// ============================================================================

export {persist, clearPersistedState, getPersistedStateSize} from './middlewares/persistence'
