import {Button, Input, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '@/client/supabase'
import {useUser, useToast} from '@/store'
import {getProfile} from '@/db/api'
import {AuthService} from '@/services/authService'
import './index.scss'

export default function Login() {
  // ========== P9级Store使用 ==========
  const {setUser, updateStats} = useUser()
  const {showToast} = useToast()

  // ✅ 本地UI状态
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [wechatLoading, setWechatLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  // 用户名密码登录/注册
  const handleUsernameAuth = async () => {
    // ✅ 表单验证
    if (!agreed) {
      showToast('请先同意用户协议和隐私政策', 'error')
      return
    }

    if (!username || !password) {
      showToast('请输入用户名和密码', 'error')
      return
    }

    // 用户名只允许字母、数字和下划线
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      showToast('用户名只能包含字母、数字和下划线', 'error')
      return
    }

    setLoading(true)

    try {
      const email = `${username}@miaoda.com`

      if (isLogin) {
        // ========== 登录流程 ==========
        const {data: authData, error: authError} = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (authError) {
          showToast(authError.message, 'error')
          return
        }

        // ✅ P9级：登录成功后更新全局用户状态
        if (authData.user) {
          const profile = await getProfile(authData.user.id)
          if (profile) {
            setUser(profile)
            // ✅ 异步获取真实统计数据
            updateStats().catch((err) => console.error('获取统计数据失败:', err))
          }
        }

        showToast('登录成功', 'success')

        // 检查是否有重定向路径
        const redirectPath = Taro.getStorageSync('loginRedirectPath')
        if (redirectPath) {
          Taro.removeStorageSync('loginRedirectPath')
          // 判断是否为tabBar页面
          const tabBarPages = [
            'pages/home/index',
            'pages/aigc-studio/index',
            'pages/museum/index',
            'pages/diy-shop/index',
            'pages/profile/index'
          ]
          if (tabBarPages.includes(redirectPath)) {
            Taro.switchTab({url: `/${redirectPath}`})
          } else {
            Taro.navigateTo({url: `/${redirectPath}`})
          }
        } else {
          Taro.switchTab({url: '/pages/home/index'})
        }
      } else {
        // ========== 注册流程 ==========
        const {error: signUpError} = await supabase.auth.signUp({
          email,
          password
        })

        if (signUpError) {
          showToast(signUpError.message, 'error')
          return
        }

        showToast('注册成功，请登录', 'success')
        setIsLogin(true)
      }
    } catch (error) {
      console.error('认证错误:', error)
      showToast('操作失败', 'error')
    } finally {
      setLoading(false)
    }
  }

  // ========== 微信登录 - P9级企业标准实现 ==========
  const handleWechatLogin = async () => {
    // ✅ 协议验证
    if (!agreed) {
      showToast('请先同意用户协议和隐私政策', 'error')
      return
    }

    // ✅ 环境检查
    if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) {
      showToast('微信授权登录请在小程序体验，网页端请使用用户名密码登录', 'info')
      return
    }

    setWechatLoading(true)

    try {
      // 调用统一的微信登录服务
      const profile = await AuthService.wechat.login({
        onSuccess: (userProfile) => {
          // ✅ 更新全局Store
          setUser(userProfile)
          // ✅ 异步获取统计数据
          updateStats().catch((err) => console.error('获取统计数据失败:', err))
        },
        onError: (error) => {
          console.error('微信登录失败:', error)
        }
      })

      if (profile) {
        // ✅ 登录成功，处理页面跳转
        setTimeout(() => {
          // 检查是否有重定向路径
          const redirectPath = Taro.getStorageSync('loginRedirectPath')
          if (redirectPath) {
            Taro.removeStorageSync('loginRedirectPath')
            const tabBarPages = [
              'pages/home/index',
              'pages/aigc-studio/index',
              'pages/museum/index',
              'pages/diy-shop/index',
              'pages/profile/index'
            ]
            if (tabBarPages.includes(redirectPath)) {
              Taro.switchTab({url: `/${redirectPath}`})
            } else {
              Taro.navigateTo({url: `/${redirectPath}`})
            }
          } else {
            Taro.switchTab({url: '/pages/home/index'})
          }
        }, 1500) // 等待Toast显示完成
      }
    } catch (error) {
      console.error('❌ 微信登录异常:', error)
      showToast('登录失败，请重试', 'error')
    } finally {
      setWechatLoading(false)
    }
  }

  return (
    <View className="min-h-screen bg-background texture-paper flex flex-col items-center justify-center p-6">
      {/* Logo区域 */}
      <View className="mb-12 text-center">
        <Text className="text-4xl font-bold gradient-text block mb-2">智绘西夏</Text>
        <Text className="text-sm text-muted-foreground">历史的骨骼 · 数字的灵魂</Text>
      </View>

      {/* 登录表单 */}
      <View className="w-full max-w-sm glass-card rounded-2xl p-6 shadow-elegant">
        <View className="mb-6">
          <Text className="text-lg font-bold text-foreground mb-4">{isLogin ? '登录' : '注册'}</Text>

          {/* 用户名输入 */}
          <View className="mb-4">
            <View className="bg-input rounded-xl border border-border px-4 py-3">
              <Input
                className="w-full text-foreground"
                style={{padding: 0, border: 'none', background: 'transparent'}}
                placeholder="用户名"
                value={username}
                onInput={(e) => setUsername(e.detail.value)}
              />
            </View>
          </View>

          {/* 密码输入 */}
          <View className="mb-4">
            <View className="bg-input rounded-xl border border-border px-4 py-3">
              <Input
                className="w-full text-foreground"
                style={{padding: 0, border: 'none', background: 'transparent'}}
                password
                placeholder="密码"
                value={password}
                onInput={(e) => setPassword(e.detail.value)}
              />
            </View>
          </View>

          {/* 协议勾选 */}
          <View className="flex items-center gap-2 mb-4" onClick={() => setAgreed(!agreed)}>
            <View
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-smooth ${agreed ? 'bg-primary border-primary' : 'border-border'}`}>
              {agreed && <View className="i-mdi-check text-white text-base" />}
            </View>
            <Text className="text-xs text-muted-foreground">我已阅读并同意《用户协议》和《隐私政策》</Text>
          </View>

          {/* 登录/注册按钮 */}
          <Button
            className="w-full bg-gradient-primary text-white py-4 rounded-xl break-keep text-base shadow-elegant scale-feedback"
            size="default"
            onClick={loading ? undefined : handleUsernameAuth}>
            {loading ? (isLogin ? '登录中...' : '注册中...') : isLogin ? '登录' : '注册'}
          </Button>

          {/* 切换登录/注册 */}
          <View className="text-center mt-4">
            <Text className="text-sm text-primary" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? '没有账号?立即注册' : '已有账号?立即登录'}
            </Text>
          </View>
        </View>

        {/* 微信登录 */}
        <View className="border-t border-border pt-4">
          <Button
            className="w-full bg-secondary text-white py-4 rounded-xl break-keep text-base scale-feedback"
            size="default"
            disabled={wechatLoading}
            onClick={wechatLoading ? undefined : handleWechatLogin}>
            {wechatLoading ? '登录中...' : '🎉 微信快捷登录'}
          </Button>
        </View>
      </View>

      {/* 底部装饰 */}
      <View className="mt-8 text-center">
        <Text className="text-xs text-muted-foreground">© 2026 智绘西夏 · 文化遗产数字化平台</Text>
      </View>
    </View>
  )
}
