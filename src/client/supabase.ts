import {createClient} from '@supabase/supabase-js'
import Taro, {showToast} from '@tarojs/taro'

const supabaseUrl: string = process.env.TARO_APP_SUPABASE_URL!
const supabaseAnonKey: string = process.env.TARO_APP_SUPABASE_ANON_KEY || 'TOKEN'
const appId: string = process.env.TARO_APP_APP_ID!

// ============================================================================
// 类型定义 - P9级严格类型
// ============================================================================

interface TaroResponse<T = unknown> {
  statusCode: number
  data: T
  header?: Record<string, string>
}

interface SupabaseErrorResponse {
  code?: string
  message?: string
  msg?: string
}

// ============================================================================
// Custom Fetch - 兼容Taro环境
// ============================================================================

let noticed = false

export const customFetch: typeof fetch = async (url: string, options: RequestInit = {}) => {
  // ✅ 严格类型：处理headers
  let headers: Record<string, string> = {}

  if (options.headers) {
    if (options.headers instanceof Headers) {
      // Headers对象转换
      options.headers.forEach((value, key) => {
        headers[key] = value
      })
    } else if (options.headers instanceof Map) {
      // Map转换
      headers = Object.fromEntries(options.headers)
    } else {
      // 普通对象
      headers = options.headers as Record<string, string>
    }
  }

  const {method = 'GET', body} = options

  // ✅ Taro.request调用
  const res = (await Taro.request({
    url,
    method: method as keyof Taro.request.Method,
    header: headers,
    data: body,
    responseType: 'text'
  })) as TaroResponse<SupabaseErrorResponse>

  // ✅ 全局错误提示（类型安全）
  if (res.statusCode > 300 && res.data?.code === 'SupabaseNotReady' && !noticed) {
    const tip = res.data.message || res.data.msg || '服务端报错'
    noticed = true
    showToast({
      title: tip,
      icon: 'error',
      duration: 5000
    })
  }

  // ✅ 严格类型：构造Response对象
  return {
    ok: res.statusCode >= 200 && res.statusCode < 300,
    status: res.statusCode,
    statusText: res.statusCode >= 200 && res.statusCode < 300 ? 'OK' : 'Error',
    json: async () => res.data,
    text: async () => JSON.stringify(res.data),
    blob: async () => new Blob([JSON.stringify(res.data)]),
    arrayBuffer: async () => new ArrayBuffer(0),
    headers: new Headers(res.header || {}),
    redirected: false,
    type: 'basic' as ResponseType,
    url
  } as Response
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: customFetch
  },
  auth: {
    storageKey: `${appId}-auth-token`
  }
})
