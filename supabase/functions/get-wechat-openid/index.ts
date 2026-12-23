const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const WECHAT_MINIPROGRAM_LOGIN_APP_ID = Deno.env.get('WECHAT_MINIPROGRAM_LOGIN_APP_ID') || ''
const WECHAT_MINIPROGRAM_LOGIN_APP_SECRET = Deno.env.get('WECHAT_MINIPROGRAM_LOGIN_APP_SECRET') || ''

Deno.serve(async (req: Request) => {
  // 处理 CORS 预检请求
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { code } = await req.json()
    
    if (!code) {
      return new Response(JSON.stringify({ success: false, error: '缺少code参数' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${WECHAT_MINIPROGRAM_LOGIN_APP_ID}&secret=${WECHAT_MINIPROGRAM_LOGIN_APP_SECRET}&js_code=${code}&grant_type=authorization_code`
    const res = await fetch(url)
    const data = await res.json()

    if (data.errcode) {
      console.error(`[WeChatLogin FAILED] error=${data.errmsg}`)
      return new Response(JSON.stringify({ success: false, error: data.errmsg }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }
    
    console.log(`[WeChatLogin SUCCESS] openid=${data.openid}`)
    return new Response(JSON.stringify({ success: true, openid: data.openid }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (err) {
    console.error(`[WeChatLogin ERROR] error=${err?.message || String(err)}`)
    return new Response(JSON.stringify({ success: false, error: err?.message || String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
