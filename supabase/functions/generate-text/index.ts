import {buildAiUrl, getAiProviderConfig} from '../_shared/ai-provider.ts'
import {errorResponse, okResponse} from '../_shared/http-response.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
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

    const body = await req.json()
    const {messages, model, ...rest} = body || {}

    if (!messages || !Array.isArray(messages)) {
      return errorResponse(corsHeaders, {code: 'INVALID_REQUEST', message: '缺少必需参数: messages'}, {status: 400})
    }

    const stream = typeof rest.stream === 'boolean' ? rest.stream : true

    const response = await fetch(buildAiUrl(config.baseUrl, '/chat/completions'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: model || config.chatModel,
        messages,
        stream,
        ...rest
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[TextGeneration ERROR] status=${response.status}, error=${errorText}`)
      return errorResponse(
        corsHeaders,
        {
          code: 'UPSTREAM_REQUEST_FAILED',
          message: `文本生成API请求失败: ${response.status}`,
          details: errorText
        },
        {status: response.status}
      )
    }

    if (stream) {
      return new Response(response.body, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive'
        }
      })
    }

    const data = await response.json()
    return okResponse(corsHeaders, data)
  } catch (error) {
    console.error('[TextGeneration ERROR]:', error instanceof Error ? error.message : 'Unknown error', error)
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
