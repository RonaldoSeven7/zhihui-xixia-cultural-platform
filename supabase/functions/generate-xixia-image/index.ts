// ============================================================================
// 智绘西夏 - AI 图片生成服务（西夏神韵增强版）
// ============================================================================

import {buildAiUrl, getAiProviderConfig} from '../_shared/ai-provider.ts'
import {errorResponse, okResponse} from '../_shared/http-response.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// 从环境变量读取配置
const aiProviderConfig = getAiProviderConfig()
const RATE_LIMIT_PER_MINUTE = 10
const CACHE_TTL_SECONDS = 3600
const REQUEST_TIMEOUT_MS = 60000
const MAX_RETRY_ATTEMPTS = 3

// ============================================================================
// 类型定义
// ============================================================================

interface PromptRequest {
  prompt: string
  userId?: string
  category?: 'general' | 'artifact' | 'character' | 'landscape' // 图片类别
}

interface GenerationResponse {
  success: boolean
  imageUrl?: string
  error?: string
  cached?: boolean
  retryCount?: number
  culturalTrivia?: string // 西夏历史小知识
}

interface CacheEntry {
  imageUrl: string
  timestamp: number
  prompt: string
  culturalTrivia: string
}

interface RateLimitEntry {
  count: number
  resetTime: number
}

// ============================================================================
// 西夏文化知识库（Mock 数据）
// ============================================================================

const XIXIA_CULTURAL_TRIVIA = [
  '西夏文字由李元昊命令野利仁荣创制，共有六千余字，采用会意和形声的方法，笔画繁复，有"天书"之称。',
  '党项族原为羌族的一支，唐朝时被赐姓李，建立西夏王朝后融合了汉、藏、回鹘等多民族文化。',
  '西夏陵被誉为"东方金字塔"，共有9座帝陵和140多座陪葬墓，规模宏大，建筑风格独特。',
  '妙音鸟是西夏佛教艺术中的标志性图案，象征着极乐世界的祥瑞，常见于壁画和陶瓷装饰中。',
  '西夏剔刻花是一种独特的陶瓷工艺，在黑釉或绿釉上剔刻出精美花纹，技艺精湛，极具辨识度。',
  '贺兰山岩画有数千年历史，记录了从原始社会到西夏时期的生活场景，是研究西北地区历史的宝贵资料。',
  '西夏黑水城是丝绸之路上的重要驿站，出土了大量西夏文献和文物，被誉为"东方庞贝"。',
  '西夏佛教壁画融合了藏传佛教和汉传佛教的艺术特色，色彩浓郁，构图饱满，具有独特的美学风格。',
  '敦煌莫高窟中有西夏时期修建的洞窟，其壁画色彩更加鲜艳，人物造型更加生动，展现了西夏艺术的辉煌。',
  '西夏瓷器以青瓷和黑釉瓷为主，器型古朴大方，釉色温润如玉，深受收藏家喜爱。',
  '西夏刻本《番汉合时掌中珠》是研究西夏语言的重要文献，记录了大量西夏文和汉文的对照词汇。',
  '西夏王陵的八角攒尖顶建筑风格独树一帜，融合了中原、西域和藏传建筑的特点。',
  '党项武士骁勇善战，骑射技艺高超，曾与辽、宋、金等强国长期抗衡，维持了西夏近200年的国祚。',
  '西夏瓷枕上常绘有精美的人物、花卉图案，线条流畅，构图生动，反映了西夏民众的审美情趣。',
  '西夏时期的丝绸之路贸易繁荣，珍珠、玛瑙、琉璃等珍宝通过西夏流入中原，促进了东西方文化交流。'
]

/**
 * 根据提示词内容生成匹配的文化小知识
 */
function generateCulturalTrivia(prompt: string): string {
  const lowerPrompt = prompt.toLowerCase()
  
  // 关键词映射到对应的文化知识
  const keywordMap: Record<string, number[]> = {
    '文字|文': [0, 10],
    '党项|武士|骑马': [1, 12],
    '陵|金字塔': [2, 11],
    '妙音鸟|鸟': [3],
    '剔刻花|陶瓷|瓷器|瓷': [4, 9, 13],
    '贺兰山|岩画': [5],
    '黑水城|庞贝': [6],
    '壁画|佛教|佛': [7, 8],
    '敦煌|莫高窟': [8],
    '丝绸之路|贸易|商队': [14]
  }
  
  // 查找匹配的关键词
  for (const [keywords, indices] of Object.entries(keywordMap)) {
    const patterns = keywords.split('|')
    if (patterns.some(pattern => lowerPrompt.includes(pattern))) {
      // 随机选择一个匹配的知识
      const randomIndex = indices[Math.floor(Math.random() * indices.length)]
      return XIXIA_CULTURAL_TRIVIA[randomIndex]
    }
  }
  
  // 没有匹配则随机返回一个
  return XIXIA_CULTURAL_TRIVIA[Math.floor(Math.random() * XIXIA_CULTURAL_TRIVIA.length)]
}

/**
 * 检测图片类别（用于精准提示词优化）
 */
function detectImageCategory(prompt: string): 'artifact' | 'character' | 'landscape' | 'general' {
  const lowerPrompt = prompt.toLowerCase()
  
  // 文物类关键词
  const artifactKeywords = [
    '文物', '器物', '陶瓷', '瓷器', '瓷', '青瓷', '黑釉',
    '剔刻花', '瓷枕', '瓷瓶', '瓷碗', '瓷盘',
    'artifact', 'relic', 'pottery', 'ceramic', 'vessel'
  ]
  
  // 人物类关键词
  const characterKeywords = [
    '武士', '党项', '人物', '僧人', '将军', '官员', '妃子',
    '骑士', '士兵', '工匠', '画师', '商人',
    'warrior', 'character', 'person', 'people', 'soldier'
  ]
  
  // 风景类关键词
  const landscapeKeywords = [
    '陵', '西夏陵', '贺兰山', '黑水城', '城市', '建筑', '宫殿',
    '风景', '山水', '丝绸之路', '沙漠', '草原',
    'landscape', 'mountain', 'city', 'architecture', 'tomb'
  ]
  
  if (artifactKeywords.some(kw => lowerPrompt.includes(kw))) {
    return 'artifact'
  }
  
  if (characterKeywords.some(kw => lowerPrompt.includes(kw))) {
    return 'character'
  }
  
  if (landscapeKeywords.some(kw => lowerPrompt.includes(kw))) {
    return 'landscape'
  }
  
  return 'general'
}

/**
 * 智能提示词优化（西夏神韵增强版）
 * 
 * 优化策略：
 * 1. 核心风格关键词：西夏美学 + 吉卜力风格
 * 2. 材质与色彩：敦煌壁画纹理 + 青瓷釉色
 * 3. 分类优化：文物/人物/风景使用不同的增强关键词
 * 4. 负面提示词：避免现代元素、低质量输出
 */
function optimizePrompt(userPrompt: string, category?: string): string {
  const cleaned = userPrompt.trim()
  const isChinese = /[\u4e00-\u9fa5]/.test(cleaned)
  
  // 自动检测类别（如果未指定）
  const imageCategory = category || detectImageCategory(cleaned)
  
  // ============================================================================
  // 核心风格关键词（申报书要求）
  // ============================================================================
  
  // 西夏美学核心关键词（必须包含）
  const xixiaCoreStyle = [
    'Western Xia Dynasty style',          // 西夏王朝风格
    'Dunhuang mural textures',            // 敦煌壁画纹理
    'Ghibli studio style',                // 吉卜力工作室风格
    'celadon glaze colors',               // 青瓷釉色
    'mysterious ancient civilization'      // 神秘古文明
  ].join(', ')
  
  // ============================================================================
  // 分类优化关键词
  // ============================================================================
  
  let categoryKeywords = ''
  
  switch (imageCategory) {
    case 'artifact':
      // 文物类：强调博物馆光照、细节、历史感
      categoryKeywords = [
        'museum lighting',           // 博物馆光照
        'historical relic',          // 历史遗物
        'highly detailed texture',   // 高度细节纹理
        'ancient craftsmanship',     // 古代工艺
        'tangible cultural heritage' // 物质文化遗产
      ].join(', ')
      break
      
    case 'character':
      // 人物类：强调服饰、动态、历史氛围
      categoryKeywords = [
        'traditional costume',       // 传统服饰
        'dynamic pose',              // 动态姿势
        'historical atmosphere',     // 历史氛围
        'ethnic features',           // 民族特征
        'noble temperament'          // 高贵气质
      ].join(', ')
      break
      
    case 'landscape':
      // 风景类：强调建筑、环境、宏大场景
      categoryKeywords = [
        'epic landscape',            // 史诗级风景
        'ancient architecture',      // 古代建筑
        'atmospheric perspective',   // 空气透视
        'historical site',           // 历史遗址
        'majestic scenery'           // 宏伟景象
      ].join(', ')
      break
      
    default:
      // 通用类：平衡所有特征
      categoryKeywords = [
        'artistic composition',      // 艺术构图
        'cultural heritage',         // 文化遗产
        'historical elegance'        // 历史典雅
      ].join(', ')
  }
  
  // ============================================================================
  // 色彩与材质关键词（西夏特色）
  // ============================================================================
  
  const colorAndMaterial = [
    'earth tones',                   // 大地色系
    'turquoise blue accents',        // 松石蓝点缀（算力蓝）
    'terracotta red highlights',     // 赤陶红高光（西夏赫）
    'aged paper texture',            // 古纸纹理
    'ink wash painting style',       // 水墨画风格
    'mineral pigments'               // 矿物颜料
  ].join(', ')
  
  // ============================================================================
  // 技术质量关键词
  // ============================================================================
  
  const qualityKeywords = [
    'masterpiece',                   // 杰作
    'best quality',                  // 最佳质量
    '8k uhd',                        // 8K超高清
    'professional artwork',          // 专业艺术作品
    'fine details',                  // 精细细节
    'studio lighting',               // 工作室光照
    'sharp focus'                    // 锐利对焦
  ].join(', ')
  
  // ============================================================================
  // 负面提示词（避免现代元素和低质量）
  // ============================================================================
  
  const negativePrompts = [
    'modern elements',               // 现代元素
    'contemporary fashion',          // 当代时尚
    'plastic texture',               // 塑料质感
    'digital artifacts',             // 数字伪影
    'low quality',                   // 低质量
    'blurry',                        // 模糊
    'distorted',                     // 扭曲
    'watermark',                     // 水印
    'text',                          // 文字
    'signature',                     // 签名
    'oversaturated colors'           // 过饱和色彩
  ].join(', ')
  
  // ============================================================================
  // 组合最终提示词
  // ============================================================================
  
  // 中文提示词需要添加中文前缀（便于AI理解）
  const chinesePrefix = isChinese 
    ? '西夏王朝艺术风格, 敦煌壁画质感, 宫崎骏吉卜力画风, 青瓷釉色, 神秘古文明, ' 
    : ''
  
  const optimizedPrompt = [
    chinesePrefix,                   // 中文前缀（如果需要）
    xixiaCoreStyle,                  // 核心风格（必须）
    categoryKeywords,                // 分类关键词
    colorAndMaterial,                // 色彩材质
    cleaned,                         // 用户原始输入
    qualityKeywords,                 // 质量关键词
    `negative prompt: ${negativePrompts}` // 负面提示词
  ].filter(Boolean).join(', ')
  
  return optimizedPrompt
}

// ============================================================================
// 缓存与限流
// ============================================================================

const cache = new Map<string, CacheEntry>()
const rateLimitStore = new Map<string, RateLimitEntry>()
const requestDedup = new Map<string, Promise<Response>>()

function getCacheKey(prompt: string): string {
  let hash = 0
  for (let i = 0; i < prompt.length; i++) {
    const char = prompt.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return `img:${Math.abs(hash)}`
}

function isCacheValid(entry: CacheEntry): boolean {
  const now = Date.now()
  return (now - entry.timestamp) < (CACHE_TTL_SECONDS * 1000)
}

function getCache(cacheKey: string): CacheEntry | null {
  const entry = cache.get(cacheKey)
  if (entry && isCacheValid(entry)) {
    console.log(`[Cache HIT] ${cacheKey}`)
    return entry
  }
  
  if (entry) {
    cache.delete(cacheKey)
    console.log(`[Cache EXPIRED] ${cacheKey}`)
  }
  
  return null
}

function setCache(cacheKey: string, imageUrl: string, prompt: string, culturalTrivia: string): void {
  cache.set(cacheKey, {
    imageUrl,
    timestamp: Date.now(),
    prompt,
    culturalTrivia
  })
  console.log(`[Cache SET] ${cacheKey}`)
}

function checkRateLimit(userId: string): { allowed: boolean; resetIn?: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(userId)
  
  if (!entry) {
    rateLimitStore.set(userId, {
      count: 1,
      resetTime: now + 60000
    })
    return { allowed: true }
  }
  
  if (now >= entry.resetTime) {
    rateLimitStore.set(userId, {
      count: 1,
      resetTime: now + 60000
    })
    return { allowed: true }
  }
  
  if (entry.count >= RATE_LIMIT_PER_MINUTE) {
    const resetIn = Math.ceil((entry.resetTime - now) / 1000)
    console.warn(`[RateLimit] User ${userId} exceeded limit, reset in ${resetIn}s`)
    return { allowed: false, resetIn }
  }
  
  entry.count++
  return { allowed: true }
}

// ============================================================================
// 带重试的 API 调用
// ============================================================================

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  attempts = 0
): Promise<Response> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok && response.status >= 500 && attempts < MAX_RETRY_ATTEMPTS) {
      const retryDelay = Math.pow(2, attempts) * 1000
      console.warn(`[Retry] Attempt ${attempts + 1}/${MAX_RETRY_ATTEMPTS}, waiting ${retryDelay}ms`)
      
      await new Promise(resolve => setTimeout(resolve, retryDelay))
      return fetchWithRetry(url, options, attempts + 1)
    }
    
    return response
    
  } catch (error) {
    if (attempts < MAX_RETRY_ATTEMPTS) {
      const retryDelay = Math.pow(2, attempts) * 1000
      console.warn(`[Retry] Network error, attempt ${attempts + 1}/${MAX_RETRY_ATTEMPTS}`)
      
      await new Promise(resolve => setTimeout(resolve, retryDelay))
      return fetchWithRetry(url, options, attempts + 1)
    }
    
    throw error
  }
}

// ============================================================================
// 图片生成核心函数
// ============================================================================

/**
 * 生成稳定的 seed（基于提示词内容）
 * 策略：对于相似的提示词，生成相对稳定但不完全相同的 seed
 */
function generateStableSeed(prompt: string): number {
  // 提取关键词进行哈希
  const keywords = prompt.toLowerCase().replace(/[^\w\u4e00-\u9fa5\s]/g, '')
  let hash = 0
  
  for (let i = 0; i < keywords.length; i++) {
    const char = keywords.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  
  // 添加时间因子（每小时变化，但同一小时内相对稳定）
  const hourFactor = Math.floor(Date.now() / (1000 * 60 * 60))
  const stableSeed = Math.abs(hash + hourFactor) % 1000000
  
  return stableSeed
}

/**
 * 调用 SiliconFlow API 生成图片
 */
async function generateImage(
  prompt: string, 
  category: string,
  retryCount = 0
): Promise<GenerationResponse> {
  try {
    // 1. 优化提示词（注入西夏神韵）
    const optimizedPrompt = optimizePrompt(prompt, category)
    console.log(`[Prompt] Original: ${prompt}`)
    console.log(`[Prompt] Category: ${category}`)
    console.log(`[Prompt] Optimized: ${optimizedPrompt.substring(0, 150)}...`)
    
    // 2. 生成稳定的 seed（确保构图稳定性）
    const stableSeed = generateStableSeed(prompt)
    console.log(`[Seed] Stable seed: ${stableSeed}`)
    
    // 3. 调用统一 AI Provider API
    const response = await fetchWithRetry(
      buildAiUrl(aiProviderConfig.baseUrl, '/images/generations'),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${aiProviderConfig.apiKey}`,
        },
        body: JSON.stringify({
          model: aiProviderConfig.imageModel,
          prompt: optimizedPrompt,
          image_size: '1024x1024',
          batch_size: 1,
          num_inference_steps: 20,        // 保持较高步数确保质量
          guidance_scale: 8.5,             // 提高引导强度，确保风格准确
          seed: stableSeed                 // 稳定的 seed，减少随机性
        }),
      }
    )
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[API Error] Status ${response.status}: ${errorText}`)
      
      return {
        success: false,
        error: `API 请求失败 (${response.status})`,
        retryCount
      }
    }
    
    const data = await response.json()
    const imageUrl = data.images?.[0]?.url || data.data?.[0]?.url
    
    if (!imageUrl) {
      console.error('[API Error] No image URL in response')
      return {
        success: false,
        error: data?.error?.message || data?.message || '未返回图片 URL',
        retryCount
      }
    }
    
    // 4. 生成文化小知识
    const culturalTrivia = generateCulturalTrivia(prompt)
    console.log(`[Trivia] ${culturalTrivia.substring(0, 50)}...`)
    
    console.log(`[Success] Image generated: ${imageUrl}`)
    
    return {
      success: true,
      imageUrl,
      culturalTrivia,
      retryCount
    }
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`[Exception] ${errorMessage}`, error)
    
    return {
      success: false,
      error: errorMessage,
      retryCount
    }
  }
}

// ============================================================================
// 主函数
// ============================================================================

Deno.serve(async (req) => {
  const startTime = Date.now()
  
  // 处理 CORS 预检请求
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  
  try {
    // ========================================
    // 1. 验证 API Key
    // ========================================
    if (!aiProviderConfig.apiKey) {
      console.error('[ERROR] AI_API_KEY not configured')
      return errorResponse(
        corsHeaders,
        {code: 'AI_CONFIG_MISSING', message: 'AI_API_KEY 未配置，请联系管理员'},
        {status: 500}
      )
    }
    
    // ========================================
    // 2. 解析请求
    // ========================================
    let body: PromptRequest
    try {
      body = await req.json()
    } catch {
      return errorResponse(corsHeaders, {code: 'INVALID_REQUEST', message: '无效的请求格式'}, {status: 400})
    }
    
    const { prompt, userId = 'anonymous', category = 'general' } = body
    
    // ========================================
    // 3. 参数验证
    // ========================================
    if (!prompt || typeof prompt !== 'string') {
      return errorResponse(corsHeaders, {code: 'INVALID_REQUEST', message: '缺少必需参数: prompt'}, {status: 400})
    }
    
    if (prompt.length > 1000) {
      return errorResponse(
        corsHeaders,
        {code: 'PROMPT_TOO_LONG', message: '提示词过长，请控制在1000字符以内'},
        {status: 400}
      )
    }
    
    // ========================================
    // 4. Rate Limiting 检查
    // ========================================
    const rateLimitCheck = checkRateLimit(userId)
    if (!rateLimitCheck.allowed) {
      console.warn(`[RateLimit] User ${userId} blocked`)
      return errorResponse(
        corsHeaders,
        {
          code: 'RATE_LIMITED',
          message: `请求过于频繁，请在 ${rateLimitCheck.resetIn} 秒后重试`,
          details: {retryAfter: rateLimitCheck.resetIn}
        },
        {
          status: 429,
          extraHeaders: {'Retry-After': String(rateLimitCheck.resetIn)}
        }
      )
    }
    
    // ========================================
    // 5. 检查缓存
    // ========================================
    const cacheKey = getCacheKey(prompt + category)
    const cachedEntry = getCache(cacheKey)
    
    if (cachedEntry) {
      const elapsed = Date.now() - startTime
      console.log(`[Cache Hit] Returned in ${elapsed}ms`)

      const payload = {
        imageUrl: cachedEntry.imageUrl,
        culturalTrivia: cachedEntry.culturalTrivia,
        cached: true,
        elapsed: `${elapsed}ms`
      }

      return okResponse(corsHeaders, payload, {}, payload)
    }
    
    // ========================================
    // 6. 请求去重
    // ========================================
    const dedupKey = `${userId}:${cacheKey}`
    let existingRequest = requestDedup.get(dedupKey)
    
    if (existingRequest) {
      console.log(`[Dedup] Reusing existing request for ${dedupKey}`)
      return existingRequest
    }
    
    // ========================================
    // 7. 生成图片
    // ========================================
    const responsePromise = (async () => {
      const result = await generateImage(prompt, category)
      
      requestDedup.delete(dedupKey)
      
      const elapsed = Date.now() - startTime
      
      if (!result.success) {
        console.error(`[Failed] ${result.error} (${elapsed}ms)`)
        return errorResponse(
          corsHeaders,
          {
            code: 'AI_GENERATION_FAILED',
            message: result.error || '图片生成失败',
            details: {elapsed: `${elapsed}ms`, retryCount: result.retryCount}
          },
          {status: 500}
        )
      }
      
      // 写入缓存（包含文化小知识）
      if (result.imageUrl && result.culturalTrivia) {
        setCache(cacheKey, result.imageUrl, prompt, result.culturalTrivia)
      }
      
      console.log(`[Success] Generated in ${elapsed}ms (retries: ${result.retryCount || 0})`)

      const payload = {
        imageUrl: result.imageUrl,
        culturalTrivia: result.culturalTrivia,
        cached: false,
        retryCount: result.retryCount,
        elapsed: `${elapsed}ms`
      }

      return okResponse(corsHeaders, payload, {}, payload)
    })()
    
    requestDedup.set(dedupKey, responsePromise)
    
    return responsePromise
    
  } catch (error) {
    const elapsed = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`[Exception] ${errorMessage} (${elapsed}ms)`, error)
    
    return errorResponse(
      corsHeaders,
      {
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
        details: {errorMessage, elapsed: `${elapsed}ms`}
      },
      {status: 500}
    )
  }
})
