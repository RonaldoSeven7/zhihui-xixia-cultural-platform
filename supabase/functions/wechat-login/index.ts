// ============================================================================
// 微信小程序登录 - Supabase Edge Function
// ============================================================================
// 功能：处理微信小程序登录，自动创建/更新用户
// 作者：P9架构师
// ============================================================================

import {serve} from 'https://deno.land/std@0.168.0/http/server.ts'
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.39.0'

// ============================================================================
// 类型定义
// ============================================================================

interface WeChatLoginRequest {
  code: string // 微信登录凭证
  nickname?: string // 用户昵称（可选）
  avatarUrl?: string // 用户头像（可选）
}

interface WeChatApiResponse {
  openid?: string
  session_key?: string
  unionid?: string
  errcode?: number
  errmsg?: string
}

interface SupabaseUser {
  id: string
  email?: string
  user_metadata?: Record<string, unknown>
}

interface Profile {
  id: string
  openid: string
  nickname: string
  avatar_url: string
  role: string
  xixia_coins: number
  created_at: string
  updated_at: string
}

// ============================================================================
// 响应工具函数
// ============================================================================

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
  }
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {...corsHeaders(), 'Content-Type': 'application/json'}
  })
}

function errorResponse(message: string, code?: string, status = 400) {
  return jsonResponse({error: message, code}, status)
}

// ============================================================================
// 主处理函数
// ============================================================================

serve(async (req: Request) => {
  // ========== CORS 预检请求 ==========
  if (req.method === 'OPTIONS') {
    return new Response('ok', {headers: corsHeaders()})
  }

  // ========== 只允许 POST 请求 ==========
  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 'METHOD_NOT_ALLOWED', 405)
  }

  try {
    // ========== 1. 解析请求参数 ==========
    const {code, nickname, avatarUrl}: WeChatLoginRequest = await req.json()

    if (!code) {
      return errorResponse('缺少微信登录code参数', 'MISSING_CODE')
    }

    console.log('🔐 微信登录请求:', {code: code.substring(0, 10) + '...', nickname})

    // ========== 2. 获取环境变量 ==========
    const WECHAT_APP_ID = Deno.env.get('WECHAT_APP_ID')
    const WECHAT_APP_SECRET = Deno.env.get('WECHAT_APP_SECRET')
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!WECHAT_APP_ID || !WECHAT_APP_SECRET) {
      console.error('❌ 缺少微信配置')
      return errorResponse('服务端配置错误：缺少微信AppID或AppSecret', 'CONFIG_ERROR', 500)
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error('❌ 缺少Supabase配置')
      return errorResponse('服务端配置错误：缺少Supabase配置', 'CONFIG_ERROR', 500)
    }

    // ========== 3. 调用微信API获取openid ==========
    const wechatApiUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${WECHAT_APP_ID}&secret=${WECHAT_APP_SECRET}&js_code=${code}&grant_type=authorization_code`

    console.log('📞 调用微信API...')
    const wechatResponse = await fetch(wechatApiUrl)
    const wechatData: WeChatApiResponse = await wechatResponse.json()

    if (wechatData.errcode) {
      console.error('❌ 微信API错误:', wechatData)
      return errorResponse(`微信登录失败: ${wechatData.errmsg}`, 'WECHAT_API_ERROR')
    }

    if (!wechatData.openid) {
      console.error('❌ 未获取到openid:', wechatData)
      return errorResponse('未获取到微信用户标识', 'NO_OPENID')
    }

    const {openid, session_key, unionid} = wechatData
    console.log('✅ 获取到openid:', openid.substring(0, 10) + '...')

    // ========== 4. 创建Supabase Admin Client ==========
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // ========== 5. 检查用户是否已存在 ==========
    console.log('🔍 检查用户是否已存在...')
    const {data: existingProfiles, error: queryError} = await supabaseAdmin
      .from('profiles')
      .select('id, openid, nickname, avatar_url, role')
      .eq('openid', openid)
      .limit(1)

    if (queryError) {
      console.error('❌ 查询用户失败:', queryError)
      return errorResponse('查询用户失败', 'QUERY_ERROR', 500)
    }

    let userId: string
    let profile: Profile

    // ========== 6. 用户已存在 - 更新信息 ==========
    if (existingProfiles && existingProfiles.length > 0) {
      const existingProfile = existingProfiles[0] as Partial<Profile>
      userId = existingProfile.id!
      console.log('✅ 用户已存在，ID:', userId)

      // 更新昵称和头像（如果提供了新的）
      const updateData: {nickname?: string; avatar_url?: string; updated_at: string} = {
        updated_at: new Date().toISOString()
      }

      if (nickname && nickname !== existingProfile.nickname) {
        updateData.nickname = nickname
      }
      if (avatarUrl && avatarUrl !== existingProfile.avatar_url) {
        updateData.avatar_url = avatarUrl
      }

      if (updateData.nickname || updateData.avatar_url) {
        const {error: updateError} = await supabaseAdmin
          .from('profiles')
          .update(updateData)
          .eq('id', userId)

        if (updateError) {
          console.warn('⚠️ 更新用户信息失败:', updateError)
        } else {
          console.log('✅ 用户信息已更新')
        }
      }

      // 重新获取完整profile
      const {data: updatedProfile} = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      profile = updatedProfile as Profile
    }
    // ========== 7. 用户不存在 - 创建新用户 ==========
    else {
      console.log('🆕 创建新用户...')

      // 7.1 在 auth.users 表创建用户
      const email = `${openid}@wechat.xixia.app` // 使用openid生成唯一邮箱
      const randomPassword = crypto.randomUUID() // 生成随机密码（用户不需要知道）

      const {data: authData, error: authError} = await supabaseAdmin.auth.admin.createUser({
        email,
        password: randomPassword,
        email_confirm: true, // 自动确认邮箱
        user_metadata: {
          openid,
          unionid,
          session_key,
          nickname: nickname || '微信用户',
          avatar_url: avatarUrl || '',
          login_type: 'wechat'
        }
      })

      if (authError || !authData.user) {
        console.error('❌ 创建auth用户失败:', authError)
        return errorResponse('创建用户失败', 'CREATE_USER_ERROR', 500)
      }

      userId = authData.user.id
      console.log('✅ Auth用户已创建，ID:', userId)

      // 7.2 在 public.profiles 表创建用户资料
      const newProfile: Partial<Profile> = {
        id: userId,
        openid,
        nickname: nickname || '微信用户',
        avatar_url: avatarUrl || '',
        role: 'user', // 默认角色
        xixia_coins: 100, // 新用户赠送100西夏币
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const {data: insertedProfile, error: profileError} = await supabaseAdmin
        .from('profiles')
        .insert(newProfile)
        .select()
        .single()

      if (profileError) {
        console.error('❌ 创建profile失败:', profileError)
        // 如果profile创建失败，删除auth用户（保持数据一致性）
        await supabaseAdmin.auth.admin.deleteUser(userId)
        return errorResponse('创建用户资料失败', 'CREATE_PROFILE_ERROR', 500)
      }

      profile = insertedProfile as Profile
      console.log('✅ Profile已创建')
    }

    // ========== 8. 生成 Supabase Session ==========
    console.log('🎫 生成Session...')
    const {data: sessionData, error: sessionError} = await supabaseAdmin.auth.admin.createSession(
      userId
    )

    if (sessionError || !sessionData.session) {
      console.error('❌ 生成Session失败:', sessionError)
      return errorResponse('生成会话失败', 'SESSION_ERROR', 500)
    }

    console.log('✅ 微信登录成功')

    // ========== 9. 返回结果 ==========
    return jsonResponse({
      success: true,
      data: {
        session: {
          access_token: sessionData.session.access_token,
          refresh_token: sessionData.session.refresh_token,
          expires_at: sessionData.session.expires_at,
          expires_in: sessionData.session.expires_in,
          token_type: sessionData.session.token_type,
          user: sessionData.session.user
        },
        profile: {
          id: profile.id,
          openid: profile.openid,
          nickname: profile.nickname,
          avatar_url: profile.avatar_url,
          role: profile.role,
          xixia_coins: profile.xixia_coins
        },
        is_new_user: existingProfiles?.length === 0
      }
    })
  } catch (error) {
    console.error('❌ 服务器错误:', error)
    return errorResponse(
      error instanceof Error ? error.message : '服务器内部错误',
      'SERVER_ERROR',
      500
    )
  }
})

// ============================================================================
// 部署说明
// ============================================================================
/*
部署命令：
supabase functions deploy wechat-login

设置环境变量：
supabase secrets set WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>
supabase secrets set WECHAT_APP_SECRET=your-secret-here

测试命令：
curl -X POST https://your-project.supabase.co/functions/v1/wechat-login \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"code":"微信登录code"}'
*/
