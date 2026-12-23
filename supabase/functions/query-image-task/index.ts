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
    const {taskId, ...rest} = body || {}

    if (!taskId) {
      return errorResponse(corsHeaders, {code: 'INVALID_REQUEST', message: '缺少必需参数: taskId'}, {status: 400})
    }

    const response = await fetch(buildAiUrl(config.baseUrl, config.imageTaskPath), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({taskId, ...rest})
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[QueryImageTask ERROR] status=${response.status}, error=${errorText}`)
      return errorResponse(
        corsHeaders,
        {
          code: 'UPSTREAM_REQUEST_FAILED',
          message: `任务查询API请求失败: ${response.status}`,
          details: errorText
        },
        {status: response.status}
      )
    }

    const data = await response.json()
    return okResponse(corsHeaders, data)
  } catch (error) {
    console.error('[QueryImageTask ERROR]:', error instanceof Error ? error.message : 'Unknown error', error)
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
