import {Text, View} from '@tarojs/components'
import './index.scss'

/**
 * 智绘西夏 - 全局 Loading 组件
 *
 * 特色动画：西夏文字"夏"或"佛"逐渐浮现 + 呼吸效果
 * 设计理念：历史与数字的融合，展现西夏文化神韵
 */

export interface XixiaLoadingProps {
  /** 显示状态 */
  visible?: boolean
  /** 加载文案 */
  text?: string
  /** 文字类型 */
  character?: 'xia' | 'fo' | 'xin' // 夏/佛/心
  /** 尺寸 */
  size?: 'small' | 'medium' | 'large'
  /** 是否全屏遮罩 */
  fullscreen?: boolean
}

export default function XixiaLoading({
  visible = true,
  text = '加载中...',
  character = 'xia',
  size = 'medium',
  fullscreen = false
}: XixiaLoadingProps) {
  if (!visible) return null

  // 西夏文字路径（简化的 SVG path，实际应该是准确的西夏文字）
  const characterPaths = {
    // 西夏文"夏"的简化抽象形
    xia: (
      <>
        <path d="M20,10 L80,10 M50,10 L50,70 M30,35 L70,35 M25,60 L75,60" className="xixia-stroke stroke-1" />
        <circle cx="35" cy="50" r="8" className="xixia-stroke stroke-2" />
        <circle cx="65" cy="50" r="8" className="xixia-stroke stroke-3" />
      </>
    ),
    // 西夏文"佛"的简化抽象形
    fo: (
      <>
        <path d="M30,15 Q50,10 70,15 M50,15 L50,75 M25,40 L75,40" className="xixia-stroke stroke-1" />
        <path d="M30,60 Q50,70 70,60" className="xixia-stroke stroke-2" />
        <circle cx="50" cy="30" r="5" className="xixia-stroke stroke-3" />
      </>
    ),
    // 西夏文"心"的简化抽象形
    xin: (
      <>
        <path d="M50,20 L30,50 L50,80 L70,50 Z" className="xixia-stroke stroke-1" />
        <circle cx="50" cy="45" r="10" className="xixia-stroke stroke-2" />
      </>
    )
  }

  const sizeClasses = {
    small: 'xixia-loading-small',
    medium: 'xixia-loading-medium',
    large: 'xixia-loading-large'
  }

  return (
    <View className={`xixia-loading-container ${fullscreen ? 'xixia-loading-fullscreen' : ''}`}>
      <View className={`xixia-loading-content ${sizeClasses[size]}`}>
        {/* 西夏文字 SVG 动画 */}
        <View className="xixia-character-wrapper">
          <svg
            viewBox="0 0 100 100"
            className="xixia-character"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="西夏文字加载动画">
            <title>西夏文字加载动画</title>
            {/* 背景光晕 */}
            <defs>
              <radialGradient id="xixia-glow">
                <stop offset="0%" stopColor="hsl(14 56% 53%)" stopOpacity="0.3" />
                <stop offset="50%" stopColor="hsl(218 61% 42%)" stopOpacity="0.2" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </radialGradient>

              <filter id="xixia-blur">
                <feGaussianBlur in="SourceGraphic" stdDeviation="1" />
              </filter>
            </defs>

            {/* 光晕背景 */}
            <circle cx="50" cy="50" r="40" fill="url(#xixia-glow)" className="xixia-glow-bg" />

            {/* 西夏文字笔画 */}
            <g className="xixia-strokes">{characterPaths[character]}</g>
          </svg>

          {/* 粒子效果（可选） */}
          <View className="xixia-particles">
            <View className="particle particle-1" />
            <View className="particle particle-2" />
            <View className="particle particle-3" />
            <View className="particle particle-4" />
          </View>
        </View>

        {/* 加载文案 */}
        {text && <Text className="xixia-loading-text">{text}</Text>}

        {/* 进度点 */}
        <View className="xixia-loading-dots">
          <View className="dot dot-1" />
          <View className="dot dot-2" />
          <View className="dot dot-3" />
        </View>
      </View>
    </View>
  )
}
