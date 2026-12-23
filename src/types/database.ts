// ============================================================================
// 数据库类型定义 - P9级Enterprise Standard
// ============================================================================

// 枚举类型
export type UserRole = 'user' | 'admin'
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled' | 'refunded'
export type RefundStatus = 'pending_review' | 'processing' | 'completed' | 'closed' | 'abnormal'

// ============================================================================
// Supabase Database Schema - 完整的类型定义
// ============================================================================

/**
 * Database接口 - 用于Supabase类型安全查询
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>
      }
      artifacts: {
        Row: Artifact
        Insert: Omit<Artifact, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Artifact, 'id' | 'created_at' | 'updated_at'>>
      }
      creations: {
        Row: Creation
        Insert: Omit<Creation, 'id' | 'created_at'>
        Update: Partial<Omit<Creation, 'id' | 'created_at'>>
      }
      products: {
        Row: Product
        Insert: Omit<Product, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>
      }
      orders: {
        Row: Order
        Insert: Omit<Order, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Order, 'id' | 'created_at' | 'updated_at'>>
      }
      refunds: {
        Row: Refund
        Insert: Omit<Refund, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Refund, 'id' | 'created_at' | 'updated_at'>>
      }
      creation_likes: {
        Row: CreationLike
        Insert: CreationLike
        Update: Partial<CreationLike>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      order_status: OrderStatus
      refund_status: RefundStatus
    }
  }
}

export interface Profile {
  id: string
  phone: string | null
  email: string | null
  openid: string | null
  nickname: string | null
  avatar_url: string | null
  role: UserRole
  xixia_coins: number
  membership_level: string
  dao_camp: string | null
  created_at: string
  updated_at: string
}

/**
 * 文物热点标注（3D模型交互点）
 */
export interface Hotspot {
  /** 热点唯一标识 */
  id: string
  /** 热点名称 */
  title: string
  /** 热点描述 */
  description: string
  /** X坐标（归一化 0-1） */
  x: number
  /** Y坐标（归一化 0-1） */
  y: number
  /** Z坐标（可选，3D空间） */
  z?: number
  /** 热点类型 */
  type?: 'info' | 'image' | 'audio' | 'video'
  /** 关联资源URL */
  resource_url?: string | null
}

/**
 * 文物信息
 */
export interface Artifact {
  id: string
  name: string
  model_url: string | null
  texture_url: string | null
  audio_url: string | null
  description: string | null
  dynasty: string | null
  location: string | null
  hotspots: Hotspot[]
  created_at: string
  updated_at: string
}

/**
 * 参考图片信息
 */
export interface ReferenceImage {
  /** 图片URL */
  url: string
  /** 图片名称 */
  name?: string
  /** 上传时间 */
  uploaded_at?: string
  /** 图片尺寸（可选） */
  size?: {
    width: number
    height: number
  }
}

/**
 * AI创作作品（基础类型）
 */
export interface Creation {
  id: string
  user_id: string
  image_url: string
  prompt: string
  style: string
  reference_images: ReferenceImage[]
  likes_count: number
  is_public: boolean
  is_minted: boolean
  nft_hash: string | null
  created_at: string
}

/**
 * AI创作作品（带作者信息）- 用于列表展示
 */
export interface CreationWithProfile extends Creation {
  profiles: Pick<Profile, 'id' | 'nickname' | 'avatar_url'> | null
}

/**
 * 定制区域配置（文创商品）
 */
export interface CustomizationArea {
  /** X坐标（像素或百分比） */
  x: number
  /** Y坐标（像素或百分比） */
  y: number
  /** 宽度 */
  width: number
  /** 高度 */
  height: number
  /** 旋转角度（度） */
  rotation?: number
  /** 是否可调整大小 */
  resizable?: boolean
  /** 最小尺寸 */
  minSize?: {
    width: number
    height: number
  }
  /** 最大尺寸 */
  maxSize?: {
    width: number
    height: number
  }
}

/**
 * 文创商品
 */
export interface Product {
  id: string
  name: string
  type: string
  preview_url: string
  model_url: string | null
  price: number
  material: string | null
  customization_area: CustomizationArea
  stock_available: number
  stock_reserved: number
  stock_sold: number
  created_at: string
  updated_at: string
}

export interface OrderItem {
  product_id: string
  product_snapshot: Product
  quantity: number
  unit_price: number
  subtotal: number
  custom_image_url: string | null
  refunded_quantity: number
  refunded_amount: number
}

/**
 * 收货地址信息
 */
export interface ShippingInfo {
  /** 收货人姓名 */
  name: string
  /** 手机号码 */
  phone: string
  /** 完整地址 */
  address: string
  /** 省份 */
  province: string
  /** 城市 */
  city: string
  /** 区县 */
  district: string
  /** 邮政编码（可选） */
  postal_code?: string
  /** 详细地址（门牌号等） */
  detail?: string
}

/**
 * 订单信息
 */
export interface Order {
  id: string
  order_no: string
  user_id: string
  openid: string
  status: OrderStatus
  items: OrderItem[]
  total_amount: number
  refunded_amount: number
  wechat_transaction_id: string | null
  shipping_info: ShippingInfo
  version: number
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface Refund {
  id: string
  refund_no: string | null
  order_no: string
  item_index: number
  user_id: string
  initiated_by: string
  status: RefundStatus
  refund_quantity: number
  refund_amount: number
  reason: string | null
  wechat_refund_id: string | null
  version: number
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface CreationLike {
  user_id: string
  creation_id: string
  created_at: string
}

// ============================================================================
// 图片上传相关
// ============================================================================

export interface UploadFileInput {
  path: string
  size: number
  name?: string
  originalFileObj?: File
}

/**
 * 上传结果数据
 */
export interface UploadData {
  /** 存储路径 */
  path: string
  /** 完整路径 */
  fullPath: string
  /** 公开访问URL */
  publicUrl: string
  /** 文件大小（字节） */
  size?: number
  /** 文件类型 */
  type?: string
}

/**
 * 上传结果
 */
export interface UploadResult {
  success: boolean
  data?: UploadData
  error?: string
}

// ============================================================================
// API Response 类型 - P9级严格定义
// ============================================================================

/**
 * 统一的API响应类型
 */
export interface ApiResponse<T = unknown> {
  data: T | null
  error: Error | null
  count?: number
  status?: number
}

/**
 * Supabase查询响应类型
 */
export interface SupabaseResponse<T = unknown> {
  data: T | null
  error: {
    message: string
    details?: string
    hint?: string
    code?: string
  } | null
  count?: number | null
  status: number
  statusText: string
}

/**
 * 分页查询参数
 */
export interface PaginationParams {
  page: number
  pageSize: number
  orderBy?: string
  ascending?: boolean
}

/**
 * 分页响应数据
 */
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
