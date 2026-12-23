import {Button, Image, ScrollView, Text, Textarea, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useState} from 'react'
import {analyzeAiImage, generateAiText, generateXixiaImage, queryAiImageTask} from '../../services/aiService'
import {useLoading, useToast} from '@/store'
import './index.scss'

export default function AigcStudio() {
  const showDebugPanel = process.env.NODE_ENV !== 'production'

  // ========== P9级Store使用 ==========
  const {showLoading, hideLoading} = useLoading()
  const {showToast} = useToast()

  // ✅ 本地UI状态
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState<'text2img' | 'img2img'>('text2img')
  const [loading, setLoading] = useState(false)
  const [resultImage, setResultImage] = useState('')
  const [culturalTrivia, setCulturalTrivia] = useState('') // 文化小知识
  const [actionLoading, setActionLoading] = useState<'text' | 'analyze' | 'query' | null>(null)
  const [textResult, setTextResult] = useState('')
  const [analyzeResult, setAnalyzeResult] = useState('')
  const [taskId, setTaskId] = useState('')
  const [taskResult, setTaskResult] = useState('')

  const presetTags = ['党项武士', '妙音鸟', '剔刻花', '西夏文字', '贺兰山岩画', '佛教壁画', '西夏陵', '丝绸之路']

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast('请输入创作描述', 'error')
      return
    }

    setLoading(true)
    // ✅ 使用全局Loading
    showLoading('灵力汇聚中...')

    try {
      // 调用 AIGC 生成服务
      const result = await generateXixiaImage(prompt)

      if (result) {
        setResultImage(result.imageUrl)
        setCulturalTrivia(result.culturalTrivia || '')
        // ✅ 使用全局Toast
        showToast('✨ 生成成功！', 'success')
      }
    } catch (error) {
      console.error('生成失败:', error)
      // ✅ 错误提示
      showToast('生成失败，请稍后重试', 'error')
    } finally {
      hideLoading()
      setLoading(false)
    }
  }

  const addTag = (tag: string) => {
    setPrompt((prev) => (prev ? `${prev}, ${tag}` : tag))
  }

  const extractTextFromCompletion = (payload: Record<string, unknown> | null | undefined): string => {
    if (!payload) {
      return ''
    }

    const choices = payload.choices as Array<Record<string, unknown>> | undefined
    const firstChoice = choices?.[0]
    const message = firstChoice?.message as Record<string, unknown> | undefined
    const content = message?.content
    if (typeof content === 'string') {
      return content
    }

    const reasoning = (firstChoice?.delta as Record<string, unknown> | undefined)?.content
    if (typeof reasoning === 'string') {
      return reasoning
    }

    return ''
  }

  const handleGenerateText = async () => {
    if (!prompt.trim()) {
      showToast('请先输入提示词', 'error')
      return
    }

    setActionLoading('text')
    showLoading('文本生成中...')
    try {
      const result = await generateAiText([
        {
          role: 'user',
          content: `请基于以下内容生成一段西夏文化介绍，不超过120字：${prompt}`
        }
      ])

      if (result.error) {
        return
      }

      const text = extractTextFromCompletion(result.data)
      setTextResult(text || JSON.stringify(result.data || {}, null, 2))
      showToast('文本生成成功', 'success')
    } finally {
      hideLoading()
      setActionLoading(null)
    }
  }

  const handleAnalyzeImage = async () => {
    if (!prompt.trim()) {
      showToast('请先输入分析需求', 'error')
      return
    }

    setActionLoading('analyze')
    showLoading('图片分析中...')
    try {
      const result = await analyzeAiImage([
        {
          role: 'user',
          content: `请从文物风格角度分析以下描述并给出3点建议：${prompt}`
        }
      ])

      if (result.error) {
        return
      }

      const text = extractTextFromCompletion(result.data)
      setAnalyzeResult(text || JSON.stringify(result.data || {}, null, 2))
      showToast('分析完成', 'success')
    } finally {
      hideLoading()
      setActionLoading(null)
    }
  }

  const handleQueryTask = async () => {
    if (!taskId.trim()) {
      showToast('请输入任务ID', 'error')
      return
    }

    setActionLoading('query')
    showLoading('查询任务中...')
    try {
      const result = await queryAiImageTask(taskId.trim())
      if (result.error) {
        return
      }
      setTaskResult(JSON.stringify(result.data || {}, null, 2))
      showToast('任务查询完成', 'success')
    } finally {
      hideLoading()
      setActionLoading(null)
    }
  }

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView scrollY className="h-screen" style={{background: 'transparent'}}>
        {/* 顶部标题 */}
        <View className="bg-gradient-primary p-6 pb-8">
          <Text className="text-3xl font-bold text-white block mb-2">灵境·智绘</Text>
          <Text className="text-sm text-white/80 block">AI赋能西夏文化创作</Text>
        </View>

        {/* 模式切换 */}
        <View className="px-4 -mt-4 mb-4">
          <View className="bg-card rounded-2xl p-1 flex flex-row shadow-elegant">
            <View
              className={`flex-1 py-3 rounded-xl ${mode === 'text2img' ? 'bg-primary' : 'bg-transparent'}`}
              onClick={() => setMode('text2img')}>
              <Text
                className={`text-center text-base ${mode === 'text2img' ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                文生图
              </Text>
            </View>
            <View
              className={`flex-1 py-3 rounded-xl ${mode === 'img2img' ? 'bg-primary' : 'bg-transparent'}`}
              onClick={() => setMode('img2img')}>
              <Text
                className={`text-center text-base ${mode === 'img2img' ? 'text-white font-bold' : 'text-muted-foreground'}`}>
                图生图
              </Text>
            </View>
          </View>
        </View>

        {/* 咒语书 - 预设标签 */}
        <View className="px-4 mb-4">
          <View className="bg-card rounded-2xl p-4 shadow-elegant">
            <View className="flex flex-row items-center mb-3">
              <View className="i-mdi-book-open-variant text-xl text-primary mr-2" />
              <Text className="text-lg font-bold text-foreground">咒语书</Text>
            </View>
            <View className="flex flex-row flex-wrap gap-2">
              {presetTags.map((tag) => (
                <View
                  key={tag}
                  className="bg-primary/10 border border-primary/30 rounded-lg px-3 py-2"
                  onClick={() => addTag(tag)}>
                  <Text className="text-sm text-primary">{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* 创作描述输入 - 磨砂玻璃 + 鎏金边框 */}
        <View className="px-4 mb-4">
          <View className="glass-golden rounded-2xl p-4">
            <View className="flex flex-row items-center mb-3">
              <View className="i-mdi-creation text-xl text-primary mr-2" />
              <Text className="text-lg font-bold gradient-text-golden">创作描述</Text>
            </View>
            <View className="glass-input rounded-xl p-3">
              <Textarea
                className="w-full text-foreground"
                style={{padding: 0, border: 'none', background: 'transparent', minHeight: '120px'}}
                placeholder="描述你想要创作的西夏风格画作..."
                value={prompt}
                onInput={(e) => setPrompt(e.detail.value)}
                maxlength={500}
              />
            </View>
            <Text className="text-xs text-muted-foreground mt-2 block text-right">{prompt.length}/500</Text>
          </View>
        </View>

        {/* 图生图模式 - 上传参考图（磨砂玻璃风格） */}
        {mode === 'img2img' && (
          <View className="px-4 mb-4">
            <View className="glass-golden rounded-2xl p-4">
              <View className="flex flex-row items-center mb-3">
                <View className="i-mdi-image-plus text-xl text-primary mr-2" />
                <Text className="text-lg font-bold gradient-text-golden">参考图片</Text>
              </View>
              <View className="glass-upload-area border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center">
                <View className="i-mdi-cloud-upload text-4xl text-primary mb-2 upload-icon" />
                <Text className="text-sm text-muted-foreground">点击上传参考图片</Text>
                <Text className="text-xs text-muted-foreground mt-1">支持 JPG、PNG 格式</Text>
              </View>
            </View>
          </View>
        )}

        {/* 生成按钮 - 鎏金渐变 + 发光效果 */}
        <View className="px-4 pb-4">
          <Button
            className="xixia-generate-btn w-full py-4 rounded-xl break-keep text-lg"
            size="default"
            onClick={handleGenerate}
            disabled={loading}>
            {loading ? (
              <View className="flex flex-row items-center justify-center">
                <View className="loading-spinner mr-2" />
                <Text className="text-white font-bold">灵力汇聚中...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold">✨ 注入灵力</Text>
            )}
          </Button>
        </View>

        {/* 新接口调试面板（仅开发环境显示） */}
        {showDebugPanel && (
          <View className="px-4 pb-4">
            <View className="bg-card rounded-2xl p-4 shadow-elegant">
              <View className="flex flex-row items-center mb-3">
                <View className="i-mdi-api text-xl text-primary mr-2" />
                <Text className="text-lg font-bold text-foreground">新API调试面板</Text>
              </View>
              <View className="flex flex-row gap-2 mb-3">
                <Button className="flex-1 text-sm" onClick={handleGenerateText} disabled={actionLoading !== null}>
                  {actionLoading === 'text' ? '生成中...' : '文本生成'}
                </Button>
                <Button className="flex-1 text-sm" onClick={handleAnalyzeImage} disabled={actionLoading !== null}>
                  {actionLoading === 'analyze' ? '分析中...' : '图片分析'}
                </Button>
              </View>
              <View className="glass-input rounded-xl p-3 mb-3">
                <Textarea
                  className="w-full text-foreground"
                  style={{padding: 0, border: 'none', background: 'transparent', minHeight: '56px'}}
                  placeholder="可选：输入任务ID后点击“任务查询”"
                  value={taskId}
                  onInput={(e) => setTaskId(e.detail.value)}
                  maxlength={200}
                />
              </View>
              <Button className="w-full text-sm mb-3" onClick={handleQueryTask} disabled={actionLoading !== null}>
                {actionLoading === 'query' ? '查询中...' : '任务查询'}
              </Button>

              {textResult && (
                <View className="mt-3 bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <Text className="text-sm font-bold text-primary block mb-2">文本生成结果</Text>
                  <Text className="text-xs text-foreground leading-relaxed break-all">{textResult}</Text>
                </View>
              )}

              {analyzeResult && (
                <View className="mt-3 bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <Text className="text-sm font-bold text-primary block mb-2">图片分析结果</Text>
                  <Text className="text-xs text-foreground leading-relaxed break-all">{analyzeResult}</Text>
                </View>
              )}

              {taskResult && (
                <View className="mt-3 bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <Text className="text-sm font-bold text-primary block mb-2">任务查询结果</Text>
                  <Text className="text-xs text-foreground leading-relaxed break-all">{taskResult}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 生成结果展示 */}
        {resultImage && (
          <View className="px-4 pb-4">
            <View className="bg-card rounded-2xl p-4 shadow-elegant">
              <View className="flex flex-row items-center mb-3">
                <View className="i-mdi-image-check text-xl text-primary mr-2" />
                <Text className="text-lg font-bold text-foreground">生成结果</Text>
              </View>
              <View className="rounded-lg overflow-hidden shadow-md">
                <Image src={resultImage} mode="widthFix" className="w-full rounded-lg" showMenuByLongpress />
              </View>
              <Text className="text-xs text-muted-foreground mt-3 block text-center">长按图片可保存到相册</Text>

              {/* 西夏文化小知识 */}
              {culturalTrivia && (
                <View className="mt-4 bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <View className="flex flex-row items-center mb-2">
                    <View className="i-mdi-book-open-page-variant text-primary mr-2" />
                    <Text className="text-sm font-bold text-primary">西夏文化小知识</Text>
                  </View>
                  <Text className="text-xs text-foreground leading-relaxed">{culturalTrivia}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 功能说明 */}
        <View className="px-4 pb-6">
          <View className="bg-card/50 rounded-2xl p-4">
            <Text className="text-xs text-muted-foreground block mb-2">💡 使用提示：</Text>
            <Text className="text-xs text-muted-foreground block">
              1. 选择创作模式（文生图或图生图）{'\n'}
              2. 点击咒语书标签快速添加关键词{'\n'}
              3. 输入详细的创作描述{'\n'}
              4. 点击"注入灵力"开始AI创作
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
