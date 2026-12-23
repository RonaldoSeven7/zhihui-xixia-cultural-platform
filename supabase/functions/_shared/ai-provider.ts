export interface AiProviderConfig {
  apiKey: string | null
  baseUrl: string
  chatModel: string
  imageModel: string
  imageTaskPath: string
}

const DEFAULT_BASE_URL = 'https://api.siliconflow.cn/v1'
const DEFAULT_CHAT_MODEL = 'Qwen/Qwen2.5-7B-Instruct'
const DEFAULT_IMAGE_MODEL = 'black-forest-labs/FLUX.1-schnell'
const DEFAULT_IMAGE_TASK_PATH = '/images/task'

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '')
}

export function getAiProviderConfig(): AiProviderConfig {
  const apiKey = Deno.env.get('AI_API_KEY') || null

  const baseUrl = trimTrailingSlash(Deno.env.get('AI_API_BASE_URL') || DEFAULT_BASE_URL)

  return {
    apiKey,
    baseUrl,
    chatModel: Deno.env.get('AI_CHAT_MODEL') || DEFAULT_CHAT_MODEL,
    imageModel: Deno.env.get('AI_IMAGE_MODEL') || DEFAULT_IMAGE_MODEL,
    imageTaskPath: Deno.env.get('AI_IMAGE_TASK_PATH') || DEFAULT_IMAGE_TASK_PATH
  }
}

export function buildAiUrl(baseUrl: string, path: string): string {
  return `${trimTrailingSlash(baseUrl)}/${path.replace(/^\/+/, '')}`
}

