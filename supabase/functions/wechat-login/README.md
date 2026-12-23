# 微信小程序登录 Edge Function

## 功能说明

本 Edge Function 实现了微信小程序登录功能，完整流程包括：

1. 接收前端传来的微信登录 `code`
2. 调用微信API换取 `openid` 和 `session_key`
3. 检查用户是否已存在（通过openid）
4. 如果不存在，自动创建新用户（auth.users + public.profiles）
5. 如果已存在，更新用户昵称和头像（如果提供了新值）
6. 生成 Supabase Session 并返回给前端

## 部署步骤

### 1. 安装 Supabase CLI

```bash
npm install -g supabase
```

### 2. 登录 Supabase

```bash
supabase login
```

### 3. 链接到项目

```bash
supabase link --project-ref your-project-ref
```

> 💡 **提示**：`your-project-ref` 可以在 Supabase Dashboard → Settings → General → Reference ID 中找到

### 4. 设置环境变量

```bash
# 设置微信小程序 AppID
supabase secrets set WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>

# 设置微信小程序 AppSecret（从微信公众平台获取）
supabase secrets set WECHAT_APP_SECRET=your-app-secret-here
```

> ⚠️ **重要**：`WECHAT_APP_SECRET` 请从微信公众平台获取：
>
> 1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
> 2. 进入 开发 → 开发管理 → 开发设置
> 3. 找到 AppSecret（小程序密钥）
> 4. 点击"重置"生成新密钥（第一次使用）或"查看"（已生成过）

### 5. 部署 Function

```bash
# 部署单个 function
supabase functions deploy wechat-login

# 或者部署所有 functions
supabase functions deploy
```

### 6. 验证部署

部署成功后，您会看到类似输出：

```
Deployed function wechat-login on project your-project-ref.
You can inspect your deployment in the Dashboard:
https://supabase.com/dashboard/project/your-project-ref/functions/wechat-login
```

## 测试

### 使用 curl 测试

```bash
curl -X POST https://your-project-ref.supabase.co/functions/v1/wechat-login \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "code": "微信登录code",
    "nickname": "测试用户",
    "avatarUrl": "https://example.com/avatar.png"
  }'
```

### 预期响应

成功时：

```json
{
  "success": true,
  "data": {
    "session": {
      "access_token": "eyJhbG...",
      "refresh_token": "eyJhbG...",
      "expires_at": 1234567890,
      "expires_in": 3600,
      "token_type": "bearer",
      "user": {...}
    },
    "profile": {
      "id": "uuid",
      "openid": "openid",
      "nickname": "测试用户",
      "avatar_url": "https://example.com/avatar.png",
      "role": "user",
      "xixia_coins": 100
    },
    "is_new_user": true
  }
}
```

失败时：

```json
{
  "error": "错误信息",
  "code": "ERROR_CODE"
}
```

## 错误代码说明

| 错误代码 | 说明 | 解决方法 |
|---------|------|---------|
| `MISSING_CODE` | 缺少微信登录code | 检查前端是否正确传递code |
| `CONFIG_ERROR` | 服务端配置错误 | 检查环境变量是否正确设置 |
| `WECHAT_API_ERROR` | 微信API调用失败 | 检查AppID和AppSecret是否正确 |
| `NO_OPENID` | 未获取到openid | 微信API返回异常，重试或联系微信客服 |
| `QUERY_ERROR` | 数据库查询失败 | 检查数据库连接和权限 |
| `CREATE_USER_ERROR` | 创建用户失败 | 检查数据库表结构和RLS策略 |
| `CREATE_PROFILE_ERROR` | 创建profile失败 | 检查profiles表是否存在 |
| `SESSION_ERROR` | 生成会话失败 | 联系Supabase技术支持 |
| `SERVER_ERROR` | 服务器内部错误 | 查看Function日志 |

## 查看日志

```bash
# 实时查看日志
supabase functions logs wechat-login --follow

# 或者在 Supabase Dashboard 中查看
# Functions → wechat-login → Logs
```

## 常见问题

### Q: 如何获取微信小程序的 AppSecret？

A: 
1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"开发" → "开发管理" → "开发设置"
3. 找到"小程序密钥"（AppSecret）
4. 点击"重置"或"查看"（需要管理员扫码确认）

### Q: 部署后调用返回 500 错误？

A: 请检查：
1. 环境变量是否正确设置（`supabase secrets list`）
2. Supabase Service Role Key 是否有效
3. 查看 Function 日志获取详细错误信息

### Q: 微信API返回 40013 错误（invalid appid）？

A: 请确认：
1. WECHAT_APP_ID 是否正确
2. 是否与 project.config.json 中的 appid 一致
3. 该 AppID 是否已在微信公众平台注册

### Q: 用户登录成功但 profile 为空？

A: 请检查：
1. profiles 表是否已创建（参考 database_init.sql）
2. RLS 策略是否正确配置
3. 数据库触发器是否正常工作

## 安全建议

1. ✅ **永远不要在前端代码中硬编码 AppSecret**
2. ✅ **使用 Supabase Secrets 管理敏感配置**
3. ✅ **定期更新 AppSecret**
4. ✅ **启用 RLS 策略保护用户数据**
5. ✅ **监控异常登录行为**

## 相关文档

- [微信小程序登录API文档](https://developers.weixin.qq.com/miniprogram/dev/api-backend/open-api/login/auth.code2Session.html)
- [Supabase Edge Functions文档](https://supabase.com/docs/guides/functions)
- [Supabase Auth文档](https://supabase.com/docs/guides/auth)

---

**最后更新**：2026-01-31  
**版本**：V1.0
