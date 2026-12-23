import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useEffect, useRef} from 'react'
import {useUser, useUserCreations, useToast} from '@/store'
import type {Creation} from '@/types/database'
import './index.scss'

export default function MyCreations() {
  // ========== P9级Store使用 ==========
  const {user} = useUser()
  const {creations, status, error} = useUserCreations(user?.id || '')
  const {showToast} = useToast()

  // ✅ 防止内存泄漏
  const isActive = useRef(true)

  useEffect(() => {
    // ✅ 未登录提示
    if (!user && isActive.current) {
      showToast('请先登录', 'error')
      setTimeout(() => {
        Taro.reLaunch({url: '/subpackages/user/pages/login/index'})
      }, 1500)
    }

    return () => {
      isActive.current = false
    }
  }, [user])

  // ✅ 错误处理
  useEffect(() => {
    if (error && isActive.current) {
      showToast('加载作品失败，请稍后重试', 'error')
    }
  }, [error])

  // 查看作品详情
  const viewCreation = (id: string) => {
    Taro.navigateTo({url: `/subpackages/detail/pages/creation-detail/index?id=${id}`})
  }

  // 使用作品定制商品
  const useForProduct = (creation: Creation) => {
    // 保存选中的作品ID
    Taro.setStorageSync('selectedCreationId', creation.id)
    Taro.setStorageSync('selectedCreationImage', creation.image_url)
    showToast('已选择该作品，请继续选择商品', 'success')
    Taro.switchTab({url: '/pages/diy-shop/index'})
  }

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView scrollY className="h-screen" style={{background: 'transparent'}}>
        {/* 顶部标题 */}
        <View className="bg-gradient-primary p-6 pb-8">
          <Text className="text-3xl font-bold text-white block mb-2">我的作品</Text>
          <Text className="text-sm text-white/80 block">{creations.length} 件AI创作</Text>
        </View>

        {/* 作品列表 */}
        <View className="px-4 py-4">
          {/* Loading状态 */}
          {status === 'loading' && creations.length === 0 && (
            <View className="flex flex-col items-center justify-center py-12">
              <View className="i-mdi-loading animate-spin text-3xl text-primary mb-2" />
              <Text className="text-muted-foreground">加载中...</Text>
            </View>
          )}

          {/* 错误状态 */}
          {status === 'error' && creations.length === 0 && (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-alert-circle text-5xl text-destructive mb-3" />
              <Text className="text-foreground font-bold mb-2">加载失败</Text>
              <Text className="text-muted-foreground text-sm">请检查网络连接</Text>
            </View>
          )}

          {/* 空状态 */}
          {creations.length === 0 && status === 'success' && (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-palette text-5xl text-muted-foreground mb-3" />
              <Text className="text-foreground font-bold mb-2">还没有作品</Text>
              <Text className="text-muted-foreground text-sm mb-4">去AI工坊创作您的第一件作品吧！</Text>
              <View
                className="bg-gradient-primary rounded-lg px-6 py-2"
                onClick={() => Taro.switchTab({url: '/pages/aigc-studio/index'})}>
                <Text className="text-white text-sm">开始创作</Text>
              </View>
            </View>
          )}

          {/* 作品网格 */}
          {creations.length > 0 && (
            <View className="grid grid-cols-2 gap-4">
              {creations.map((creation) => (
                <View
                  key={creation.id}
                  className="bg-card rounded-2xl overflow-hidden shadow-elegant">
                  {/* 作品图片 */}
                  {creation.image_url && (
                    <View onClick={() => viewCreation(creation.id)}>
                      <Image src={creation.image_url} mode="aspectFill" className="w-full h-48" />
                    </View>
                  )}

                  {/* 作品信息 */}
                  <View className="p-3">
                    {/* Prompt */}
                    {creation.prompt && (
                      <Text className="text-sm text-foreground block mb-2 line-clamp-2">{creation.prompt}</Text>
                    )}

                    {/* 统计信息 */}
                    <View className="flex flex-row items-center justify-between mb-3">
                      <View className="flex flex-row items-center">
                        <View className="i-mdi-heart text-base text-muted-foreground mr-1" />
                        <Text className="text-xs text-muted-foreground">{creation.likes_count || 0}</Text>
                      </View>
                      <Text className="text-xs text-muted-foreground">
                        {new Date(creation.created_at).toLocaleDateString()}
                      </Text>
                    </View>

                    {/* 操作按钮 */}
                    <View
                      className="bg-primary/10 rounded-lg px-3 py-2 flex flex-row items-center justify-center"
                      onClick={(e) => {
                        e.stopPropagation()
                        useForProduct(creation)
                      }}>
                      <View className="i-mdi-shopping text-primary mr-1" />
                      <Text className="text-xs text-primary">用于定制</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  )
}
