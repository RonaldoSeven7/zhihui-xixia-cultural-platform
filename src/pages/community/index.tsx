import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useEffect, useRef} from 'react'
import {usePublicCreations, useCreationLike, useToast} from '@/store'
import type {CreationWithProfile} from '@/types/database'
import './index.scss'

export default function Community() {
  // ========== P9级Store使用 ==========
  // ✅ 公开作品流：带分页、自动缓存
  const {creations, status, error, hasMore, loadMore} = usePublicCreations(true)
  const {showToast} = useToast()

  // ✅ 防止内存泄漏
  const isActive = useRef(true)

  useEffect(() => {
    return () => {
      isActive.current = false
    }
  }, [])

  // ✅ 错误处理
  useEffect(() => {
    if (error && isActive.current) {
      showToast('加载作品失败，请稍后重试', 'error')
    }
  }, [error])

  // 跳转到作品详情
  const viewCreation = (id: string) => {
    Taro.navigateTo({url: `/subpackages/detail/pages/creation-detail/index?id=${id}`})
  }

  // 滚动到底部触发加载更多
  const handleScrollToLower = () => {
    if (hasMore && status !== 'loading') {
      console.log('[Community] Loading more creations...')
      loadMore()
    }
  }

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView
        scrollY
        className="h-screen"
        style={{background: 'transparent'}}
        onScrollToLower={handleScrollToLower}
        lowerThreshold={100}>
        {/* 顶部标题 */}
        <View className="bg-gradient-primary p-6 pb-8">
          <Text className="text-3xl font-bold text-white block mb-2">共识·社区</Text>
          <Text className="text-sm text-white/80 block">发现西夏之美</Text>
        </View>

        {/* 作品流 */}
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

          {/* 作品列表 */}
          {creations.length > 0 && (
            <View className="space-y-4">
              {creations.map((creation) => (
                <CreationCard
                  key={creation.id}
                  creation={creation}
                  onView={viewCreation}
                />
              ))}
            </View>
          )}

          {/* 加载更多 */}
          {hasMore && creations.length > 0 && (
            <View className="flex flex-col items-center justify-center py-6">
              {status === 'loading' ? (
                <>
                  <View className="i-mdi-loading animate-spin text-2xl text-primary mb-2" />
                  <Text className="text-sm text-muted-foreground">加载更多...</Text>
                </>
              ) : (
                <Text className="text-sm text-muted-foreground">下拉加载更多</Text>
              )}
            </View>
          )}

          {/* 没有更多了 */}
          {!hasMore && creations.length > 0 && (
            <View className="flex items-center justify-center py-6">
              <Text className="text-sm text-muted-foreground">没有更多了</Text>
            </View>
          )}

          {/* 空状态 */}
          {creations.length === 0 && status === 'success' && (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-image-off text-5xl text-muted-foreground mb-3" />
              <Text className="text-muted-foreground">还没有作品</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

// ============================================================================
// 作品卡片组件
// ============================================================================

interface CreationCardProps {
  creation: CreationWithProfile
  onView: (id: string) => void
}

function CreationCard({creation, onView}: CreationCardProps) {
  // ✅ 点赞功能：乐观更新
  const {isLiked, toggleLike} = useCreationLike(creation.id)

  // ✅ P9级类型：严格的事件处理（兼容Taro和React）
  const handleLike = (e: {stopPropagation: () => void}) => {
    e.stopPropagation()
    toggleLike()
  }

  return (
    <View className="bg-card rounded-2xl overflow-hidden shadow-elegant" onClick={() => onView(creation.id)}>
      {/* 作品图片 */}
      {creation.image_url && (
        <Image src={creation.image_url} mode="widthFix" className="w-full" />
      )}

      {/* 作品信息 */}
      <View className="p-4">
        {/* Prompt */}
        {creation.prompt && (
          <Text className="text-base text-foreground block mb-3 line-clamp-2">{creation.prompt}</Text>
        )}

        {/* 作者信息 */}
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center flex-1">
            <View className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-2">
              <View className="i-mdi-account text-primary" />
            </View>
            <Text className="text-sm text-muted-foreground">
              {creation.profiles?.nickname || '匿名用户'}
            </Text>
          </View>

          {/* 点赞按钮 */}
          <View className="flex flex-row items-center gap-4">
            <View className="flex flex-row items-center" onClick={handleLike}>
              <View
                className={`${isLiked ? 'i-mdi-heart' : 'i-mdi-heart-outline'} text-xl mr-1 ${isLiked ? 'text-destructive' : 'text-muted-foreground'}`}
              />
              <Text className={`text-sm ${isLiked ? 'text-destructive' : 'text-muted-foreground'}`}>
                {creation.likes_count || 0}
              </Text>
            </View>
          </View>
        </View>

        {/* 时间 */}
        <Text className="text-xs text-muted-foreground mt-2 block">
          {new Date(creation.created_at).toLocaleDateString()}
        </Text>
      </View>
    </View>
  )
}
