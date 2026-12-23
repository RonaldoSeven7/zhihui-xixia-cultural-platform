export interface EdgeErrorShape {
  code?: string
  message?: string
  details?: unknown
}

export interface EdgeResponseShape {
  success?: boolean
  data?: Record<string, unknown>
  error?: string | EdgeErrorShape
  imageUrl?: string
  culturalTrivia?: string
  cached?: boolean
  images?: Array<{url?: string}>
  message?: string
}

export interface ResolvedErrorInfo {
  code: string
  message: string
}

export const ERROR_CODE_TO_TOAST: Record<string, string> = {
  AI_CONFIG_MISSING: 'AI 服务未配置，请联系管理员',
  INVALID_REQUEST: '请求参数有误，请修改后重试',
  PROMPT_TOO_LONG: '描述过长，请精简到 1000 字以内',
  RATE_LIMITED: '请求过于频繁，请稍后再试',
  UPSTREAM_REQUEST_FAILED: 'AI 服务暂时不可用，请稍后重试',
  AI_GENERATION_FAILED: '图片生成失败，请稍后重试',
  INTERNAL_ERROR: '服务繁忙，请稍后重试',
  '30003': '模型当前不可用，请先在平台启用模型'
}

export function parseUnknownErrorDetails(details: unknown): EdgeErrorShape | null {
  if (!details) {
    return null
  }

  if (typeof details === 'object') {
    return details as EdgeErrorShape
  }

  if (typeof details === 'string') {
    try {
      const parsed = JSON.parse(details)
      return typeof parsed === 'object' && parsed ? (parsed as EdgeErrorShape) : null
    } catch {
      return null
    }
  }

  return null
}

export function resolveErrorInfo(payload: EdgeResponseShape | null | undefined): ResolvedErrorInfo {
  if (!payload) {
    return {code: 'UNKNOWN', message: '生成失败，请重试'}
  }

  if (typeof payload.error === 'string' && payload.error) {
    return {code: 'UNKNOWN', message: payload.error}
  }

  if (payload.error && typeof payload.error === 'object') {
    const nestedDetailError = parseUnknownErrorDetails(payload.error.details)
    const rawCode = payload.error.code || nestedDetailError?.code || 'UNKNOWN'
    const message = ERROR_CODE_TO_TOAST[rawCode] || payload.error.message || '生成失败，请重试'
    return {code: rawCode, message}
  }

  return {
    code: 'UNKNOWN',
    message: payload.message || '生成失败，请重试'
  }
}

