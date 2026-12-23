/**
 * @file 认证服务 (Authentication Service)
 * @description 统一管理微信登录、用户名密码登录、Token管理
 * @author P9架构师
 */

import Taro from '@tarojs/taro'
import {supabase} from '@/client/supabase'
import type {Profile} from '@/types/database'

// ============================================================================
// 类型定义
// ============================================================================

/**
 * 微信登录响应
 */
export interface WeChatLoginResponse {
  success: boolean
  data: {
    session: {
      access_token: string
      refresh_token: string
      expires_at: number
      expires_in: number
      token_type: string
      user: {
        id: string
        email?: string
        user_metadata?: Record<string, unknown>
      }
    }
    profile: Profile
    is_new_user: boolean
  }
}

/**
 * 登录选项
 */
export interface LoginOptions {
  onSuccess?: (profile: Profile) => void
  onError?: (error: Error) => void
}

/**
 * 用户名密码登录参数
 */
export interface UsernamePasswordAuth {
  username: string
  password: string
  isRegister?: boolean
}

// ============================================================================
// 微信登录服务
// ============================================================================

/**
 * 微信小程序登录
 * 标准流程：wx.login → 获取code → 调用后端Edge Function → 获取session
 */
export class WeChatAuthService {
  /**
   * 执行微信登录
   */
  static async login(options?: LoginOptions): Promise<Profile | null> {
    try {
      // ========== 1. 获取微信用户信息（可选） ==========
      let nickname: string | undefined
      let avatarUrl: string | undefined

      try {
        const userProfile = await Taro.getUserProfile({
          desc: '用于完善用户资料'
        })
        nickname = userProfile.userInfo.nickName
        avatarUrl = userProfile.userInfo.avatarUrl
        console.log('✅ 获取到微信用户信息:', {nickname})
      } catch (profileError) {
        console.warn('⚠️ 用户拒绝授权用户信息，使用默认信息')
        // 用户拒绝授权时，仍然可以登录，只是用默认昵称和头像
      }

      // ========== 2. 调用wx.login获取code ==========
      console.log('🔐 开始微信登录...')
      const loginResult = await Taro.login()

      if (!loginResult.code) {
        throw new Error('微信登录失败：未获取到code')
      }

      console.log('✅ 获取到微信code:', loginResult.code.substring(0, 10) + '...')

      // ========== 3. 调用后端Edge Function ==========
      console.log('📞 调用后端处理微信登录...')

      const supabaseUrl = process.env.TARO_APP_SUPABASE_URL
      const functionUrl = `${supabaseUrl}/functions/v1/wechat-login`

      const response = await Taro.request({
        url: functionUrl,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          apikey: process.env.TARO_APP_SUPABASE_ANON_KEY
        },
        data: {
          code: loginResult.code,
          nickname,
          avatarUrl
        }
      })

      if (response.statusCode !== 200) {
        const errorData = response.data as {error?: string; code?: string}
        throw new Error(errorData.error || '登录失败')
      }

      const result = response.data as WeChatLoginResponse

      if (!result.success || !result.data) {
        throw new Error('登录失败：响应数据异常')
      }

      const {session, profile, is_new_user} = result.data

      // ========== 4. 存储Session到Supabase客户端 ==========
      console.log('💾 存储Session...')
      const {error: setSessionError} = await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token
      })

      if (setSessionError) {
        console.error('❌ 设置Session失败:', setSessionError)
        throw new Error('设置会话失败')
      }

      // ========== 5. 本地存储用户信息 ==========
      Taro.setStorageSync('user_profile', profile)
      Taro.setStorageSync('login_type', 'wechat')

      console.log('✅ 微信登录成功!', {
        userId: profile.id,
        nickname: profile.nickname,
        isNewUser: is_new_user
      })

      // ========== 6. 提示新用户 ==========
      if (is_new_user) {
        Taro.showToast({
          title: `欢迎加入！赠送${profile.xixia_coins}西夏币`,
          icon: 'success',
          duration: 2000
        })
      } else {
        Taro.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        })
      }

      // ========== 7. 回调处理 ==========
      options?.onSuccess?.(profile)

      return profile
    } catch (error) {
      console.error('❌ 微信登录失败:', error)

      const errorMessage = error instanceof Error ? error.message : '登录失败'
      Taro.showToast({
        title: errorMessage,
        icon: 'error',
        duration: 2000
      })

      options?.onError?.(error instanceof Error ? error : new Error(errorMessage))

      return null
    }
  }

  /**
   * 检查是否已登录
   */
  static async checkLoginStatus(): Promise<boolean> {
    try {
      const {
        data: {session}
      } = await supabase.auth.getSession()
      return !!session
    } catch {
      return false
    }
  }

  /**
   * 退出登录
   */
  static async logout(): Promise<void> {
    try {
      await supabase.auth.signOut()
      Taro.removeStorageSync('user_profile')
      Taro.removeStorageSync('login_type')
      console.log('✅ 退出登录成功')
    } catch (error) {
      console.error('❌ 退出登录失败:', error)
      throw error
    }
  }
}

// ============================================================================
// 用户名密码登录服务（保留原有功能）
// ============================================================================

export class UsernamePasswordAuthService {
  /**
   * 用户名密码登录
   */
  static async login({username, password}: UsernamePasswordAuth): Promise<Profile | null> {
    try {
      // 用户名转换为邮箱格式
      const email = `${username}@miaoda.com`

      const {data: authData, error: authError} = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (authError) {
        throw new Error(authError.message)
      }

      if (!authData.user) {
        throw new Error('登录失败：未获取到用户信息')
      }

      // 获取完整的profile
      const {data: profile, error: profileError} = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single()

      if (profileError || !profile) {
        throw new Error('获取用户资料失败')
      }

      // 存储到本地
      Taro.setStorageSync('user_profile', profile)
      Taro.setStorageSync('login_type', 'username')

      console.log('✅ 用户名登录成功')
      return profile as Profile
    } catch (error) {
      console.error('❌ 用户名登录失败:', error)
      throw error
    }
  }

  /**
   * 用户名密码注册
   */
  static async register({username, password}: UsernamePasswordAuth): Promise<Profile | null> {
    try {
      // 用户名转换为邮箱格式
      const email = `${username}@miaoda.com`

      const {data: authData, error: authError} = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            nickname: username,
            login_type: 'username'
          }
        }
      })

      if (authError) {
        throw new Error(authError.message)
      }

      if (!authData.user) {
        throw new Error('注册失败：未获取到用户信息')
      }

      // 创建profile
      const newProfile: Partial<Profile> = {
        id: authData.user.id,
        nickname: username,
        avatar_url: '',
        role: 'user',
        xixia_coins: 100,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const {data: profile, error: profileError} = await supabase
        .from('profiles')
        .insert(newProfile)
        .select()
        .single()

      if (profileError) {
        throw new Error('创建用户资料失败')
      }

      // 存储到本地
      Taro.setStorageSync('user_profile', profile)
      Taro.setStorageSync('login_type', 'username')

      console.log('✅ 注册成功')
      return profile as Profile
    } catch (error) {
      console.error('❌ 注册失败:', error)
      throw error
    }
  }
}

// ============================================================================
// 导出统一的Auth服务
// ============================================================================

/**
 * 统一认证服务
 */
export const AuthService = {
  // 微信登录
  wechat: WeChatAuthService,

  // 用户名密码登录
  username: UsernamePasswordAuthService,

  /**
   * 获取当前用户
   */
  async getCurrentUser(): Promise<Profile | null> {
    try {
      const profile = Taro.getStorageSync('user_profile')
      if (profile) {
        return profile as Profile
      }

      // 如果本地没有，尝试从Supabase获取
      const {
        data: {session}
      } = await supabase.auth.getSession()

      if (!session) {
        return null
      }

      const {data: profile2, error} = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (error || !profile2) {
        return null
      }

      // 更新本地缓存
      Taro.setStorageSync('user_profile', profile2)
      return profile2 as Profile
    } catch {
      return null
    }
  },

  /**
   * 刷新用户资料
   */
  async refreshProfile(): Promise<Profile | null> {
    try {
      const {
        data: {session}
      } = await supabase.auth.getSession()

      if (!session) {
        return null
      }

      const {data: profile, error} = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (error || !profile) {
        return null
      }

      // 更新本地缓存
      Taro.setStorageSync('user_profile', profile)
      return profile as Profile
    } catch {
      return null
    }
  },

  /**
   * 统一退出登录
   */
  async logout(): Promise<void> {
    await WeChatAuthService.logout()
  }
}
