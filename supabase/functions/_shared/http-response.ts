export interface ApiErrorPayload {
  code: string
  message: string
  details?: unknown
}

interface ResponseOptions {
  status?: number
  extraHeaders?: Record<string, string>
}

function jsonHeaders(corsHeaders: Record<string, string>, extraHeaders?: Record<string, string>) {
  return {
    ...corsHeaders,
    'Content-Type': 'application/json',
    ...(extraHeaders || {})
  }
}

export function okResponse(
  corsHeaders: Record<string, string>,
  data: unknown,
  options: ResponseOptions = {},
  compatPayload: Record<string, unknown> = {}
) {
  return new Response(
    JSON.stringify({
      success: true,
      data,
      ...compatPayload
    }),
    {
      status: options.status || 200,
      headers: jsonHeaders(corsHeaders, options.extraHeaders)
    }
  )
}

export function errorResponse(
  corsHeaders: Record<string, string>,
  error: ApiErrorPayload,
  options: ResponseOptions = {}
) {
  return new Response(
    JSON.stringify({
      success: false,
      error
    }),
    {
      status: options.status || 500,
      headers: jsonHeaders(corsHeaders, options.extraHeaders)
    }
  )
}

