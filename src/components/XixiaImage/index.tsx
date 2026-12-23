import type {ImageProps} from '@tarojs/components'
import {Image, View} from '@tarojs/components'
import {useState} from 'react'
import './index.scss'

/**
 * 西夏图片组件 - 懒加载 + 骨架屏 + 失败占位
 *
 * 特性:
 * - 自动懒加载（Taro lazyLoad）
 * - 加载中呼吸动画（Skeleton）
 * - 失败占位图（西夏图腾）
 * - 性能优化（避免重复渲染）
 */

export interface XixiaImageProps extends Omit<ImageProps, 'onLoad' | 'onError'> {
  /** 图片地址 */
  src: string
  /** 图片模式 */
  mode?: keyof ImageProps.Mode
  /** 自定义类名 */
  className?: string
  /** 自定义样式 */
  style?: React.CSSProperties
  /** 是否显示骨架屏 */
  showSkeleton?: boolean
  /** 骨架屏类型 */
  skeletonType?: 'square' | 'circle' | 'rect'
  /** 占位图类型 */
  placeholderType?: 'xixia' | 'empty'
  /** 加载失败回调 */
  onLoadError?: () => void
  /** 加载成功回调 */
  onLoadSuccess?: () => void
}

export default function XixiaImage({
  src,
  mode = 'aspectFill',
  className = '',
  style,
  showSkeleton = true,
  skeletonType = 'rect',
  placeholderType = 'xixia',
  onLoadError,
  onLoadSuccess,
  ...restProps
}: XixiaImageProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const handleLoad = () => {
    setLoading(false)
    onLoadSuccess?.()
  }

  const handleError = () => {
    setLoading(false)
    setError(true)
    onLoadError?.()
  }

  // 加载中 - 骨架屏
  if (loading && showSkeleton && !error) {
    return (
      <View className={`xixia-image-skeleton ${className}`} style={style}>
        <View className={`skeleton-shimmer skeleton-${skeletonType}`}>
          <View className="shimmer-wave" />
        </View>
      </View>
    )
  }

  // 加载失败 - 占位图
  if (error) {
    return (
      <View className={`xixia-image-placeholder ${className}`} style={style}>
        {placeholderType === 'xixia' ? (
          // 西夏图腾占位
          <View className="placeholder-content">
            <View className="xixia-totem">
              <View className="totem-pattern">
                {/* 西夏文字"夏"的抽象图案 */}
                <View className="pattern-top" />
                <View className="pattern-middle" />
                <View className="pattern-bottom" />
              </View>
            </View>
            <View className="placeholder-text">图片加载失败</View>
          </View>
        ) : (
          // 空态占位
          <View className="placeholder-content">
            <View className="i-mdi-image-broken text-4xl text-muted-foreground opacity-50" />
            <View className="placeholder-text">图片不可用</View>
          </View>
        )}
      </View>
    )
  }

  // 正常显示图片
  return (
    <Image
      src={src}
      mode={mode}
      className={`xixia-image ${className}`}
      style={style}
      lazyLoad // 关键：Taro 原生懒加载
      onLoad={handleLoad}
      onError={handleError}
      {...restProps}
    />
  )
}
