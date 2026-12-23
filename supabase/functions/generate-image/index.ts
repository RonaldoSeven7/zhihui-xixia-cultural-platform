import {buildAiUrl, getAiProviderConfig} from '../_shared/ai-provider.ts'
import {errorResponse, okResponse} from '../_shared/http-response.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
}

interface ImageGenerationRequest {
  prompt?: string
  model?: string
  contents?: Array<{text?: string}>
  [key: string]: unknown
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {headers: corsHeaders})
  }

  try {
    const config = getAiProviderConfig()
    if (!config.apiKey) {
      return errorResponse(corsHeaders, {code: 'AI_CONFIG_MISSING', message: 'AI_API_KEY 未配置'}, {status: 500})
    }

    const body = (await req.json()) as ImageGenerationRequest
    const promptFromContents = Array.isArray(body.contents)
      ? body.contents
          .map((item) => item?.text || '')
          .join('\n')
          .trim()
      : ''

    const prompt = body.prompt || promptFromContents
    if (!prompt) {
      return errorResponse(corsHeaders, {code: 'INVALID_REQUEST', message: '缺少必需参数: prompt'}, {status: 400})
    }

    const {contents, model, ...rest} = body

    const response = await fetch(buildAiUrl(config.baseUrl, '/images/generations'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: model || config.imageModel,
        prompt,
        ...rest
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[ImageGeneration ERROR] status=${response.status}, error=${errorText}`)
      return errorResponse(
        corsHeaders,
        {
          code: 'UPSTREAM_REQUEST_FAILED',
          message: `图片生成API请求失败: ${response.status}`,
          details: errorText
        },
        {status: response.status}
      )
    }

    const data = await response.json()
    return okResponse(corsHeaders, data)
  } catch (error) {
    console.error('[ImageGeneration ERROR]:', error instanceof Error ? error.message : 'Unknown error', error)
    return errorResponse(
      corsHeaders,
      {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
        details: error
      },
      {status: 500}
    )
  }
})
