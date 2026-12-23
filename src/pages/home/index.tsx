import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useEffect, useState} from 'react'
import XixiaImage from '@/components/XixiaImage'
import {getPublicCreations} from '@/db/api'
import {useArtifacts, useToast} from '@/store'
import type {Creation} from '@/types/database'
import './index.scss'

/**
 * 精选作品Hook（本地状态即可）
 */
function useFeaturedCreations() {
  const [featuredCreations, setFeaturedCreations] = useState<Creation[]>([])
  const [loading, setLoading] = useState(false)
  const {showToast} = useToast()

  useEffect(() => {
    let isActive = true

    const loadCreations = async () => {
      setLoading(true)
      try {
        const creations = await getPublicCreations(6, 0)
        if (isActive) {
          setFeaturedCreations(creations)
        }
      } catch (error) {
        console.error('加载精选作品失败:', error)
        if (isActive) {
          showToast('加载精选作品失败', 'error')
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadCreations()

    return () => {
      isActive = false
    }
  }, [])

  return {featuredCreations, loading}
}

/**
 * Home页面 - P9级重构版本
 * 
 * ✅ 优化点：
 * 1. 使用useArtifacts Hook - 自动缓存60秒，与Museum页面共享
 * 2. 使用useToast Hook - 统一的错误提示
 * 3. 完整的错误处理 - 网络异常时的降级策略
 * 4. 内存泄漏防护 - useEffect清理函数
 */
export default function Home() {
  // ========== P9级Store使用 ==========
  // ✅ artifacts会自动缓存60秒，与Museum页面共享，不会重复请求！
  const {artifacts, status, error, loadArtifacts} = useArtifacts(true)
  const {featuredCreations} = useFeaturedCreations()
  const {showToast} = useToast()

  // ========== 错误处理 ==========
  useEffect(() => {
    if (error) {
      showToast('加载文物失败，请稍后重试', 'error')
    }
  }, [error])

  const navigateTo = (url: string) => {
    Taro.navigateTo({url})
  }

  return (
    <View className="min-h-screen bg-background texture-paper">
      <ScrollView scrollY style={{height: '100vh', background: 'transparent'}}>
        {/* Hero区域 - 沉浸式视频背景效果 */}
        <View className="relative h-96 overflow-hidden">
          <XixiaImage
            src="https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_88dedf24-462b-4f35-bf54-1fa4501ce1e0.jpg"
            mode="aspectFill"
            className="w-full h-full"
            skeletonType="rect"
            placeholderType="xixia"
          />
          <View className="absolute inset-0 bg-gradient-hero flex flex-col items-center justify-end pb-12">
            <Text className="text-4xl font-bold text-white mb-2 text-center">智绘西夏</Text>
            <Text className="text-sm text-white opacity-90">历史的骨骼 · 数字的灵魂</Text>
          </View>
        </View>

        {/* 时空之门 - 核心功能入口 */}
        <View className="px-4 py-8">
          <Text className="text-2xl font-bold text-foreground mb-6">时空之门</Text>

          <View className="grid grid-cols-2 gap-4">
            {/* 灵境·智绘 */}
            <View
              className="glass-card rounded-2xl p-6 shadow-card transition-smooth scale-feedback"
              onClick={() => Taro.switchTab({url: '/pages/aigc-studio/index'})}>
              <View className="i-mdi-palette text-4xl text-primary mb-3" />
              <Text className="text-lg font-bold text-foreground block mb-1">灵境·智绘</Text>
              <Text className="text-xs text-muted-foreground">AI创作西夏艺术</Text>
            </View>

            {/* 全息·博览 */}
            <View
              className="glass-card rounded-2xl p-6 shadow-card transition-smooth scale-feedback"
              onClick={() => Taro.switchTab({url: '/pages/museum/index'})}>
              <View className="i-mdi-cube-scan text-4xl text-secondary mb-3" />
              <Text className="text-lg font-bold text-foreground block mb-1">全息·博览</Text>
              <Text className="text-xs text-muted-foreground">3D文物浏览</Text>
            </View>

            {/* 文创·工坊 */}
            <View
              className="glass-card rounded-2xl p-6 shadow-card transition-smooth scale-feedback"
              onClick={() => Taro.switchTab({url: '/pages/diy-shop/index'})}>
              <View className="i-mdi-shopping text-4xl text-accent mb-3" />
              <Text className="text-lg font-bold text-foreground block mb-1">文创·工坊</Text>
              <Text className="text-xs text-muted-foreground">定制专属文创</Text>
            </View>

            {/* 共识·社区 */}
            <View
              className="glass-card rounded-2xl p-6 shadow-card transition-smooth scale-feedback"
              onClick={() => Taro.switchTab({url: '/pages/profile/index'})}>
              <View className="i-mdi-account-group text-4xl text-primary mb-3" />
              <Text className="text-lg font-bold text-foreground block mb-1">共识·社区</Text>
              <Text className="text-xs text-muted-foreground">数字策展人</Text>
            </View>
          </View>
        </View>

        {/* 每日一宝 - ✅ P9级：使用Store数据，带Loading/Error处理 */}
        <View className="px-4 py-8">
          <View className="flex justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-foreground">每日一宝</Text>
            <Text className="text-sm text-primary" onClick={() => Taro.switchTab({url: '/pages/museum/index'})}>
              查看更多
            </Text>
          </View>

          {/* Loading状态 */}
          {status === 'loading' && artifacts.length === 0 && (
            <View className="flex flex-col items-center py-12">
              <View className="i-mdi-loading animate-spin text-4xl text-primary mb-2" />
              <Text className="text-muted-foreground">加载中...</Text>
            </View>
          )}

          {/* 错误状态 */}
          {status === 'error' && artifacts.length === 0 && (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-alert-circle text-5xl text-destructive mb-3" />
              <Text className="text-foreground mb-4">加载失败</Text>
              <View className="bg-primary rounded-lg px-6 py-2" onClick={() => loadArtifacts(true)}>
                <Text className="text-white">重试</Text>
              </View>
            </View>
          )}

          {/* 文物列表 - ✅ 使用Store缓存数据 */}
          {artifacts.length > 0 && (
            <View className="space-y-4">
              {artifacts.slice(0, 3).map((artifact) => (
                <View
                  key={artifact.id}
                  className="glass-card rounded-2xl p-4 shadow-card transition-smooth"
                  onClick={() => navigateTo(`/pages/artifact-detail/index?id=${artifact.id}`)}>
                  <View className="flex gap-4">
                    <View className="w-24 h-24 bg-muted rounded-xl flex items-center justify-center">
                      <View className="i-mdi-image text-3xl text-muted-foreground" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-foreground block mb-1">{artifact.name}</Text>
                      <Text className="text-xs text-muted-foreground block mb-2">
                        {artifact.dynasty} · {artifact.location}
                      </Text>
                      <Text className="text-sm text-foreground line-clamp-2">{artifact.description}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 精选作品 */}
        <View className="px-4 py-8">
          <View className="flex justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-foreground">精选作品</Text>
            <Text className="text-sm text-primary" onClick={() => Taro.switchTab({url: '/pages/aigc-studio/index'})}>
              创作我的
            </Text>
          </View>

          <View className="grid grid-cols-2 gap-4">
            {featuredCreations.map((creation) => (
              <View
                key={creation.id}
                className="glass-card rounded-2xl overflow-hidden shadow-card transition-smooth"
                onClick={() => navigateTo(`/pages/creation-detail/index?id=${creation.id}`)}>
                {/* 使用 XixiaImage 组件 - 懒加载 + 骨架屏 */}
                <XixiaImage
                  src={creation.image_url}
                  mode="aspectFill"
                  className="w-full h-40"
                  skeletonType="rect"
                  placeholderType="xixia"
                />
                <View className="p-3">
                  <Text className="text-sm text-foreground line-clamp-2 block mb-2">{creation.prompt}</Text>
                  <View className="flex items-center gap-2">
                    <View className="i-mdi-heart text-primary" />
                    <Text className="text-xs text-muted-foreground">{creation.likes_count}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* 底部空间 */}
        <View className="h-20" />
      </ScrollView>
    </View>
  )
}
