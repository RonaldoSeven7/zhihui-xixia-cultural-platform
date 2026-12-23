import type {BaseEventOrig, ScrollViewProps} from '@tarojs/components'
import {ScrollView, View} from '@tarojs/components'
import {useCallback, useRef, useState} from 'react'

/**
 * 虚拟列表组件 - 高性能长列表渲染
 *
 * 原理：
 * - 只渲染可视区域内的元素
 * - 使用绝对定位模拟完整列表高度
 * - 滚动时动态计算需要渲染的元素
 *
 * 适用场景：
 * - 文物列表（Museum）
 * - 作品列表（Community）
 * - 订单列表（Orders）
 */

export interface VirtualListProps<T> {
  /** 数据源 */
  data: T[]
  /** 每个列表项的高度（必须固定） */
  itemHeight: number
  /** 可视区域高度 */
  containerHeight: number
  /** 渲染函数 */
  renderItem: (item: T, index: number) => React.ReactNode
  /** 列表项唯一key提取函数 */
  keyExtractor: (item: T, index: number) => string
  /** 预渲染数量（缓冲区，默认3） */
  overscan?: number
  /** 自定义类名 */
  className?: string
  /** 空态组件 */
  emptyComponent?: React.ReactNode
  /** 加载中组件 */
  loadingComponent?: React.ReactNode
  /** 是否加载中 */
  loading?: boolean
  /** 滚动回调 */
  onScroll?: ScrollViewProps['onScroll']
}

export default function VirtualList<T>({
  data,
  itemHeight,
  containerHeight,
  renderItem,
  keyExtractor,
  overscan = 3,
  className = '',
  emptyComponent,
  loadingComponent,
  loading = false,
  onScroll
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0)
  const scrollViewRef = useRef<ScrollView | null>(null)

  // 计算总高度
  const totalHeight = data.length * itemHeight

  // 计算可视区域的起始和结束索引
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
  const endIndex = Math.min(data.length - 1, Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan)

  // 可见的数据
  const visibleData = data.slice(startIndex, endIndex + 1)

  // 滚动处理
  const handleScroll = useCallback(
    (e: BaseEventOrig<ScrollViewProps.onScrollDetail>) => {
      const {scrollTop: newScrollTop} = e.detail
      setScrollTop(newScrollTop)
      onScroll?.(e)
    },
    [onScroll]
  )

  // 加载中
  if (loading && loadingComponent) {
    return <View className={className}>{loadingComponent}</View>
  }

  // 空态
  if (!loading && data.length === 0 && emptyComponent) {
    return <View className={className}>{emptyComponent}</View>
  }

  return (
    <ScrollView
      ref={scrollViewRef}
      scrollY
      className={className}
      style={{height: `${containerHeight}px`}}
      onScroll={handleScroll}
      scrollWithAnimation={false} // 关闭滚动动画，提升性能
    >
      {/* 占位容器（撑起滚动高度） */}
      <View style={{height: `${totalHeight}px`, position: 'relative'}}>
        {/* 可见元素容器 */}
        <View
          style={{
            position: 'absolute',
            top: `${startIndex * itemHeight}px`,
            left: 0,
            right: 0
          }}>
          {visibleData.map((item, idx) => {
            const actualIndex = startIndex + idx
            return (
              <View key={keyExtractor(item, actualIndex)} style={{height: `${itemHeight}px`}}>
                {renderItem(item, actualIndex)}
              </View>
            )
          })}
        </View>
      </View>
    </ScrollView>
  )
}
