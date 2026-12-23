import {Button, Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useState} from 'react'
import {supabase} from '@/client/supabase'
import {useUser, useUserStats, useAppStore} from '@/store'
import type {Profile as ProfileType} from '@/types/database'
import './index.scss'

/**
 * Profile页面 - P9级重构版本
 * 
 * ✅ 核心优化：
 * 1. 使用useUser Hook - 用户信息自动持久化
 * 2. 使用useUserStats Hook - 真实的统计数据（不再是0！）
 * 3. 统一的Loading和Toast管理
 * 4. 完整的错误处理
 */
export default function Profile() {
  // ========== P9级Store使用 ==========
  const {user, isLoggedIn, setUser} = useUser()
  const {stats, updateStats} = useUserStats()
  const [loading, setLoading] = useState(true)

  // ========== 加载用户信息 ==========
  useDidShow(() => {
    loadProfile()
  })

  const loadProfile = async () => {
    setLoading(true)
    try {
      const {
        data: {user: authUser}
      } = await supabase.auth.getUser()

      if (!authUser) {
        Taro.showToast({title: '请先登录', icon: 'none'})
        setTimeout(() => {
          // ✅ 修复：登录页不是TabBar页面，使用reLaunch（在user分包中）
          Taro.reLaunch({url: '/subpackages/user/pages/login/index'})
        }, 1500)
        return
      }

      const {data, error} = await supabase.from('profiles').select('*').eq('id', authUser.id).single()

      if (error) throw error

      // ✅ 使用Store管理用户状态
      setUser(data)

      // ✅ 更新真实统计数据
      updateStats()
    } catch (error) {
      console.error('加载用户信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // ========== 退出登录 ==========
  const handleLogout = async () => {
    Taro.showModal({
      title: '退出登录',
      content: '确定要退出登录吗?',
      success: async (res) => {
        if (res.confirm) {
          await supabase.auth.signOut()

          // ✅ 清除Store状态
          const {reset: resetUser} = useAppStore.getState()
          resetUser()

          Taro.clearStorageSync()
          Taro.showToast({title: '已退出登录', icon: 'success'})
          setTimeout(() => {
            Taro.reLaunch({url: '/subpackages/user/pages/login/index'})
          }, 1500)
        }
      }
    })
  }

  const menuItems = [
    {
      icon: 'i-mdi-palette',
      title: '我的作品',
      desc: '查看AI创作历史',
      url: '/pages/my-creations/index',
      color: 'text-purple-500'
    },
    {
      icon: 'i-mdi-shopping',
      title: '我的订单',
      desc: '查看文创订单',
      url: '/pages/orders/index',
      color: 'text-blue-500'
    },
    {
      icon: 'i-mdi-heart',
      title: '我的收藏',
      desc: '收藏的文物和作品',
      url: '',
      color: 'text-red-500'
    },
    {
      icon: 'i-mdi-trophy',
      title: '成就勋章',
      desc: '数字策展人等级',
      url: '',
      color: 'text-yellow-500'
    }
  ]

  const settingItems = [
    {icon: 'i-mdi-account-edit', title: '编辑资料'},
    {icon: 'i-mdi-shield-account', title: '账号安全'},
    {icon: 'i-mdi-bell', title: '消息通知'},
    {icon: 'i-mdi-help-circle', title: '帮助中心'},
    {icon: 'i-mdi-information', title: '关于我们'}
  ]

  if (loading) {
    return (
      <View className="min-h-screen bg-gradient-dark flex items-center justify-center">
        <Text className="text-muted-foreground">加载中...</Text>
      </View>
    )
  }

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView scrollY className="h-screen" style={{background: 'transparent'}}>
        {/* 用户信息卡片 */}
        <View className="bg-gradient-primary p-6 pb-12">
          <View className="flex flex-row items-center">
            {/* 头像 */}
            <View className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mr-4">
              {user?.avatar_url ? (
                <Image src={user.avatar_url} mode="aspectFill" className="w-full h-full rounded-full" />
              ) : (
                <View className="i-mdi-account text-4xl text-white" />
              )}
            </View>

            {/* 用户信息 */}
            <View className="flex-1">
              <Text className="text-2xl font-bold text-white block mb-1">{user?.nickname || '西夏探索者'}</Text>
              <Text className="text-sm text-white/80 block mb-2">
                {user?.membership_level || '青铜会员'} · {user?.dao_camp || '未加入阵营'}
              </Text>
              <View className="flex flex-row items-center">
                <View className="i-mdi-coin text-yellow-300 mr-1" />
                <Text className="text-sm text-white">西夏币: {user?.xixia_coins || 0}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 数据统计 - ✅ P9级：真实数据，不再是假的0！ */}
        <View className="px-4 -mt-8 mb-4">
          <View className="bg-card rounded-2xl p-4 shadow-elegant">
            <View className="flex flex-row items-center justify-around">
              <View className="flex-1 flex flex-col items-center">
                <Text className="text-2xl font-bold text-primary block mb-1">{stats.creationsCount}</Text>
                <Text className="text-xs text-muted-foreground">AI作品</Text>
              </View>
              <View className="w-px h-8 bg-border" />
              <View className="flex-1 flex flex-col items-center">
                <Text className="text-2xl font-bold text-primary block mb-1">{stats.ordersCount}</Text>
                <Text className="text-xs text-muted-foreground">订单</Text>
              </View>
              <View className="w-px h-8 bg-border" />
              <View className="flex-1 flex flex-col items-center">
                <Text className="text-2xl font-bold text-primary block mb-1">{stats.collectionsCount}</Text>
                <Text className="text-xs text-muted-foreground">收藏</Text>
              </View>
              <View className="w-px h-8 bg-border" />
              <View className="flex-1 flex flex-col items-center">
                <Text className="text-2xl font-bold text-primary block mb-1">{stats.likesCount}</Text>
                <Text className="text-xs text-muted-foreground">点赞</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 功能菜单 */}
        <View className="px-4 mb-4">
          <View className="bg-card rounded-2xl overflow-hidden shadow-elegant">
            {menuItems.map((item, index) => (
              <View key={index}>
                <View
                  className="flex flex-row items-center p-4"
                  onClick={() => item.url && Taro.navigateTo({url: item.url})}>
                  <View className={`${item.icon} text-2xl ${item.color} mr-3`} />
                  <View className="flex-1">
                    <Text className="text-base font-bold text-foreground block mb-1">{item.title}</Text>
                    <Text className="text-xs text-muted-foreground">{item.desc}</Text>
                  </View>
                  <View className="i-mdi-chevron-right text-xl text-muted-foreground" />
                </View>
                {index < menuItems.length - 1 && <View className="h-px bg-border mx-4" />}
              </View>
            ))}
          </View>
        </View>

        {/* 设置菜单 */}
        <View className="px-4 mb-4">
          <View className="bg-card rounded-2xl overflow-hidden shadow-elegant">
            {settingItems.map((item, index) => (
              <View key={index}>
                <View className="flex flex-row items-center p-4">
                  <View className={`${item.icon} text-xl text-muted-foreground mr-3`} />
                  <Text className="flex-1 text-base text-foreground">{item.title}</Text>
                  <View className="i-mdi-chevron-right text-xl text-muted-foreground" />
                </View>
                {index < settingItems.length - 1 && <View className="h-px bg-border mx-4" />}
              </View>
            ))}
          </View>
        </View>

        {/* 管理员入口 */}
        {user?.role === 'admin' && (
          <View className="px-4 mb-4">
            <View
              className="bg-gradient-primary rounded-2xl p-4 flex flex-row items-center"
              onClick={() => Taro.navigateTo({url: '/subpackages/admin/pages/admin-refunds/index'})}>
              <View className="i-mdi-shield-crown text-3xl text-white mr-3" />
              <View className="flex-1">
                <Text className="text-white font-bold block mb-1">管理员面板</Text>
                <Text className="text-white/80 text-xs block">退款管理和系统设置</Text>
              </View>
              <View className="i-mdi-chevron-right text-2xl text-white" />
            </View>
          </View>
        )}

        {/* 退出登录 */}
        <View className="px-4 pb-8">
          <Button
            className="w-full bg-card text-foreground py-4 rounded-xl border border-border break-keep text-base"
            size="default"
            onClick={handleLogout}>
            退出登录
          </Button>
        </View>

        {/* 版权信息 */}
        <View className="px-4 pb-6 flex flex-col items-center">
          <Text className="text-xs text-muted-foreground block mb-1">智绘西夏 v1.0.0</Text>
          <Text className="text-xs text-muted-foreground">© 2026 智绘西夏 All Rights Reserved</Text>
        </View>
      </ScrollView>
    </View>
  )
}
