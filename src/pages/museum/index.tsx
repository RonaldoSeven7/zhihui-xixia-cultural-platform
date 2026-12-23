import {ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useEffect, useState} from 'react'
import VirtualList from '@/components/VirtualList'
import XixiaImage from '@/components/XixiaImage'
import {useArtifacts, useToast} from '@/store'
import type {Artifact} from '@/types/database'
import './index.scss'

/**
 * Museum页面 - P9级重构版本
 * 
 * ✅ 核心优化：
 * 1. 使用useArtifacts Hook - 与Home页面共享缓存！
 * 2. 如果Home页面已加载，这里直接使用缓存，0网络请求
 * 3. 完整的错误处理和内存泄漏防护
 */
export default function Museum() {
  // ========== P9级Store使用 ==========
  // ✅ 与Home页面共享artifacts缓存，不会重复请求！
  const {artifacts, status, error, loadArtifacts} = useArtifacts(true)
  const {showToast} = useToast()
  const [containerHeight, setContainerHeight] = useState(0)

  // ========== 初始化容器高度 ==========
  useEffect(() => {
    Taro.getSystemInfo({
      success: (res) => {
        // 减去头部和其他固定元素的高度（约280px）
        setContainerHeight(res.windowHeight - 280)
      }
    })
  }, [])

  // ========== 错误处理 ==========
  useEffect(() => {
    if (error) {
      showToast('加载文物失败，请稍后重试', 'error')
    }
  }, [error])

  const viewArtifact = (id: string) => {
    Taro.navigateTo({url: `/subpackages/detail/pages/artifact-detail/index?id=${id}`})
  }

  // 渲染单个文物卡片
  const renderArtifactItem = (artifact: Artifact) => (
    <View
      className="bg-card rounded-2xl overflow-hidden shadow-elegant mx-4 mb-4"
      onClick={() => viewArtifact(artifact.id)}>
      {/* 文物图片 - 使用 XixiaImage */}
      {artifact.texture_url && (
        <XixiaImage
          src={artifact.texture_url}
          mode="aspectFill"
          className="w-full h-48"
          skeletonType="rect"
          placeholderType="xixia"
        />
      )}

      {/* 文物信息 */}
      <View className="p-4">
        <Text className="text-lg font-bold text-foreground block mb-2">{artifact.name}</Text>

        <View className="flex flex-row items-center gap-4 mb-3">
          {artifact.dynasty && (
            <View className="flex flex-row items-center">
              <View className="i-mdi-calendar text-primary mr-1" />
              <Text className="text-sm text-muted-foreground">{artifact.dynasty}</Text>
            </View>
          )}
          {artifact.location && (
            <View className="flex flex-row items-center">
              <View className="i-mdi-map-marker text-primary mr-1" />
              <Text className="text-sm text-muted-foreground">{artifact.location}</Text>
            </View>
          )}
        </View>

        {artifact.description && (
          <Text className="text-sm text-muted-foreground line-clamp-2 block mb-3">{artifact.description}</Text>
        )}

        {/* 功能按钮 */}
        <View className="flex flex-row gap-2">
          <View className="flex-1 bg-primary/10 rounded-lg py-2 flex flex-row items-center justify-center">
            <View className="i-mdi-rotate-3d text-primary mr-1" />
            <Text className="text-sm text-primary">3D查看</Text>
          </View>
          {artifact.audio_url && (
            <View className="flex-1 bg-primary/10 rounded-lg py-2 flex flex-row items-center justify-center">
              <View className="i-mdi-volume-high text-primary mr-1" />
              <Text className="text-sm text-primary">语音讲解</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  )

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView scrollY className="h-screen" style={{background: 'transparent'}}>
        {/* 顶部标题 */}
        <View className="bg-gradient-primary p-6 pb-8">
          <Text className="text-3xl font-bold text-white block mb-2">全息·博览</Text>
          <Text className="text-sm text-white/80 block">穿越千年,触摸西夏文明</Text>
        </View>

        {/* 西夏陵选择 */}
        <View className="px-4 -mt-4 mb-4">
          <View className="bg-card rounded-2xl p-4 shadow-elegant">
            <View className="flex flex-row items-center mb-3">
              <View className="i-mdi-map-marker text-xl text-primary mr-2" />
              <Text className="text-lg font-bold text-foreground">西夏陵号</Text>
            </View>
            <ScrollView scrollX className="whitespace-nowrap">
              <View className="flex flex-row gap-3">
                {['一号陵', '二号陵', '三号陵', '四号陵', '五号陵', '六号陵'].map((tomb) => (
                  <View key={tomb} className="bg-gradient-primary rounded-xl px-6 py-3 inline-block shadow-elegant">
                    <Text className="text-white font-bold">{tomb}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* 文物列表 - 虚拟列表优化 */}
        <View className="pb-6">
          <View className="flex flex-row items-center justify-between mb-4 px-4">
            <Text className="text-xl font-bold text-foreground">珍贵文物</Text>
            <Text className="text-sm text-muted-foreground">{artifacts.length} 件</Text>
          </View>

          {containerHeight > 0 && (
            <VirtualList
              data={artifacts}
              itemHeight={360} // 每个文物卡片的固定高度（图片192px + 内容约168px）
              containerHeight={containerHeight}
              renderItem={renderArtifactItem}
              keyExtractor={(item) => item.id}
              overscan={2} // 预渲染上下各2个元素
              loading={status === 'loading' && artifacts.length === 0}
              loadingComponent={
                <View className="flex flex-col items-center justify-center py-12 px-4">
                  <View className="i-mdi-loading animate-spin text-4xl text-primary mb-3" />
                  <Text className="text-muted-foreground">加载中...</Text>
                </View>
              }
              emptyComponent={
                status === 'error' && artifacts.length === 0 ? (
                  <View className="bg-card rounded-2xl p-8 flex flex-col items-center mx-4">
                    <View className="i-mdi-alert-circle text-5xl text-destructive mb-3" />
                    <Text className="text-foreground mb-4">加载失败</Text>
                    <View className="bg-primary rounded-lg px-6 py-2" onClick={() => loadArtifacts(true)}>
                      <Text className="text-white">重试</Text>
                    </View>
                  </View>
                ) : (
                  <View className="bg-card rounded-2xl p-8 flex flex-col items-center mx-4">
                    <View className="i-mdi-cube-outline text-5xl text-muted-foreground mb-3" />
                    <Text className="text-muted-foreground">暂无文物数据</Text>
                  </View>
                )
              }
            />
          )}
        </View>

        {/* AR入口提示 */}
        <View className="px-4 pb-6">
          <View className="bg-gradient-primary rounded-2xl p-4 flex flex-row items-center">
            <View className="i-mdi-augmented-reality text-3xl text-white mr-3" />
            <View className="flex-1">
              <Text className="text-white font-bold block mb-1">AR实景体验</Text>
              <Text className="text-white/80 text-xs block">将文物放置在现实空间中</Text>
            </View>
            <View className="i-mdi-chevron-right text-2xl text-white" />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
