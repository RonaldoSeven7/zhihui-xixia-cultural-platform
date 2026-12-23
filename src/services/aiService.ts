import Taro from '@tarojs/taro'
import {supabase} from '@/client/supabase'
import {ERROR_CODE_TO_TOAST, type EdgeResponseShape, parseUnknownErrorDetails, resolveErrorInfo} from './aiError'

/**
 * AI 图片生成结果
 */
export interface XixiaImageResult {
  imageUrl: string
  culturalTrivia?: string // 西夏历史小知识
  cached?: boolean
}

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant' | string
  content: unknown
}

export interface AiServiceError {
  code: string
  message: string
}

export interface AiServiceResult<T> {
  data: T | null
  error: AiServiceError | null
}

interface InvokeOptions {
  showToastOnError?: boolean
}

function getImageUrlFromPayload(payload: EdgeResponseShape | null | undefined): string | undefined {
  if (!payload) {
    return undefined
  }

  const nestedData = payload.data as Record<string, unknown> | undefined
  const nestedImages = nestedData?.images as Array<{url?: string}> | undefined
  const nestedDataList = nestedData?.data as Array<{url?: string}> | undefined

  return (
    payload.imageUrl ||
    payload.images?.[0]?.url ||
    (nestedData?.imageUrl as string | undefined) ||
    nestedImages?.[0]?.url ||
    nestedDataList?.[0]?.url
  )
}

function normalizeXixiaImageResult(payload: EdgeResponseShape | null | undefined): XixiaImageResult | null {
  const imageUrl = getImageUrlFromPayload(payload)
  if (!imageUrl) {
    return null
  }

  const nestedData = payload?.data as Record<string, unknown> | undefined
  const culturalTrivia =
    payload?.culturalTrivia ||
    (nestedData?.culturalTrivia as string | undefined) ||
    undefined
  const cached =
    payload?.cached !== undefined
      ? payload.cached
      : (nestedData?.cached as boolean | undefined)

  return {
    imageUrl,
    culturalTrivia,
    cached
  }
}

function showErrorToast(message: string) {
  Taro.showToast({
    title: message,
    icon: 'none',
    duration: 3000
  })
}

function normalizeInvokeError(error: unknown): AiServiceError {
  const parsedContext = parseUnknownErrorDetails((error as {context?: unknown})?.context)
  const code = parsedContext?.code || 'UNKNOWN'
  const message = ERROR_CODE_TO_TOAST[code] || parsedContext?.message || '生成失败，请重试'
  return {code, message}
}

async function invokeAiFunction<T = Record<string, unknown>>(
  functionName: string,
  body: Record<string, unknown>,
  options: InvokeOptions = {}
): Promise<AiServiceResult<T>> {
  const {showToastOnError = true} = options

  try {
    const {data, error} = await supabase.functions.invoke(functionName, {body})

    if (error) {
      const normalizedError = normalizeInvokeError(error)
      console.error(`❌ ${functionName} 调用失败`, error)
      if (showToastOnError) {
        showErrorToast(normalizedError.message)
      }
      return {data: null, error: normalizedError}
    }

    const payload = data as EdgeResponseShape
    if (payload?.success === false) {
      const resolvedError = resolveErrorInfo(payload)
      console.error(`❌ ${functionName} 业务失败:`, payload)
      if (showToastOnError) {
        showErrorToast(resolvedError.message)
      }
      return {data: null, error: {code: resolvedError.code, message: resolvedError.message}}
    }

    const normalizedData = (payload?.data !== undefined ? payload.data : payload) as T
    return {data: normalizedData, error: null}
  } catch (error: unknown) {
    const normalizedError: AiServiceError = {
      code: 'NETWORK_ERROR',
      message: '网络错误，请重试'
    }
    console.error(`❌ ${functionName} 请求异常`, error)
    if (showToastOnError) {
      showErrorToast(normalizedError.message)
    }
    return {data: null, error: normalizedError}
  }
}

/**
 * 调用 Supabase Edge Function 生成西夏风格图片
 * @param prompt 用户输入的提示词
 * @param category 图片类别（可选：general/artifact/character/landscape）
 * @returns 生成结果对象（包含图片URL和文化小知识），失败返回null
 */
export async function generateXixiaImage(
  prompt: string,
  category?: 'general' | 'artifact' | 'character' | 'landscape'
): Promise<XixiaImageResult | null> {
  console.log('正在生成图片，提示词：', prompt)
  console.log('图片类别：', category || 'auto-detect')

  const {data, error} = await invokeAiFunction<EdgeResponseShape>(
    'generate-xixia-image',
    {prompt, category},
    {showToastOnError: true}
  )

  if (error || !data) {
    return null
  }

  console.log('✅ Edge Function 响应：', data)

  const normalized = normalizeXixiaImageResult(data)
  if (!normalized) {
    const resolvedError = resolveErrorInfo(data)
    console.error('❌ 未返回图片URL', data)
    showErrorToast(resolvedError.message)
    return null
  }

  console.log('✅ 图片生成成功：', normalized.imageUrl)
  if (normalized.culturalTrivia) {
    console.log('📚 文化小知识：', normalized.culturalTrivia)
  }

  return normalized
}

export async function generateAiText(
  messages: AiChatMessage[],
  options: Record<string, unknown> = {}
): Promise<AiServiceResult<Record<string, unknown>>> {
  return invokeAiFunction<Record<string, unknown>>(
    'generate-text',
    {
      messages,
      stream: false,
      ...options
    },
    {showToastOnError: true}
  )
}

export async function analyzeAiImage(
  messages: AiChatMessage[],
  options: Record<string, unknown> = {}
): Promise<AiServiceResult<Record<string, unknown>>> {
  return invokeAiFunction<Record<string, unknown>>(
    'analyze-image',
    {
      messages,
      stream: false,
      ...options
    },
    {showToastOnError: true}
  )
}

export async function queryAiImageTask(
  taskId: string,
  options: Record<string, unknown> = {}
): Promise<AiServiceResult<Record<string, unknown>>> {
  return invokeAiFunction<Record<string, unknown>>(
    'query-image-task',
    {
      taskId,
      ...options
    },
    {showToastOnError: true}
  )
}
