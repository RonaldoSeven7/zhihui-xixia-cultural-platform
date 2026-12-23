# 安全配置指南

## 概述

本文档说明如何安全地配置"智绘西夏"小程序的第三方 API 密钥。

## 🔒 安全原则

### ❌ 不安全的做法（已修复）

```typescript
// ❌ 错误：在客户端硬编码 API Key
const response = await Taro.request({
  url: 'https://api.siliconflow.cn/v1/images/generations',
  header: {
    'Authorization': 'Bearer sk-xxxxxx' // 暴露在客户端！
  }
})
```

**问题**：
- API 密钥暴露在客户端代码中
- 任何人都可以通过反编译小程序获取密钥
- 密钥可能被滥用，产生额外费用

### ✅ 安全的做法（当前实现）

```typescript
// ✅ 正确：通过后端代理调用
const {data} = await supabase.functions.invoke('generate-xixia-image', {
  body: {prompt: '描述词'}
})
```

**优势**：
- API 密钥存储在服务端环境变量
- 客户端无法访问敏感信息
- 可以在服务端添加访问控制和限流

## 架构设计

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   小程序    │         │  Supabase Edge   │         │  SiliconFlow    │
│  (客户端)   │────────▶│    Function      │────────▶│      API        │
│             │  安全请求 │   (后端代理)      │  携带密钥 │                 │
└─────────────┘         └──────────────────┘         └─────────────────┘
                               ↑
                               │
                        环境变量存储
                        AI_API_KEY
```

## 环境变量配置

### 1. 本地开发环境

#### 步骤 1：创建本地环境变量文件

```bash
cd supabase
cp .env.example .env.local
```

#### 步骤 2：编辑 `.env.local` 文件

```bash
# AI Provider API Key
AI_API_KEY=your_api_key_here
```

#### 步骤 3：启动本地 Supabase

```bash
supabase start
supabase functions serve generate-xixia-image --env-file supabase/.env.local
```

### 2. 生产环境配置

#### 通过 Supabase Dashboard

1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 选择你的项目
3. 进入 **Settings** → **Edge Functions** → **Secrets**
4. 点击 **New Secret**
5. 添加以下配置：
   - Name: `AI_API_KEY`
   - Value: `sk-your-production-api-key`
6. 点击 **Save**
7. 重新部署 Edge Function

#### 通过 CLI 配置（推荐）

```bash
# 设置生产环境密钥
supabase secrets set AI_API_KEY=your-production-api-key

# 验证配置
supabase secrets list

# 重新部署
supabase functions deploy generate-xixia-image
```

## 如何获取 API Key

### SiliconFlow API Key

1. 访问 [硅基流动官网](https://siliconflow.cn)
2. 注册/登录账号
3. 进入 **控制台** → **API Keys**
4. 创建新的 API Key
5. 复制密钥并妥善保管

⚠️ **安全提示**：
- 不要将 API Key 提交到 Git 仓库
- 定期轮换密钥
- 为不同环境使用不同的密钥
- 监控 API 使用量，防止滥用

## .gitignore 配置

确保以下文件已添加到 `.gitignore`：

```gitignore
# 环境变量文件
.env
.env.local
.env.*.local
supabase/.env.local

# 避免提交敏感信息
**/secrets/
**/*.key
**/*.pem
```

## 验证配置

### 测试本地环境

```bash
# 调用本地 Edge Function
curl -X POST http://localhost:54321/functions/v1/generate-xixia-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
  -d '{"prompt": "西夏武士"}'
```

### 测试生产环境

在小程序中输入描述词，点击"注入灵力"按钮，观察控制台日志。

## 故障排查

### 问题：API Key 未配置

```
Error: API Key 未配置
```

**解决方案**：
1. 检查 `supabase/.env.local` 文件是否存在
2. 验证环境变量名称是否正确：`AI_API_KEY`
3. 重启 Supabase Functions 服务

### 问题：401 Unauthorized

```
Error: SiliconFlow API请求失败: 401
```

**解决方案**：
1. 验证 API Key 是否有效
2. 检查是否有足够的 API 调用额度
3. 确认 API Key 权限设置

### 问题：环境变量未生效

**解决方案**：
```bash
# 重新加载环境变量
supabase functions serve generate-xixia-image --env-file supabase/.env.local --no-verify-jwt

# 或者重启整个服务
supabase stop
supabase start
```

## 最佳实践

1. **分离环境**：开发、测试、生产使用不同的 API Key
2. **最小权限**：只授予必要的 API 权限
3. **监控使用**：定期检查 API 调用量和费用
4. **访问控制**：在 Edge Function 中添加用户认证
5. **限流保护**：实现请求频率限制，防止滥用
6. **日志审计**：记录所有 API 调用，便于追踪

## 扩展阅读

- [Supabase Edge Functions 文档](https://supabase.com/docs/guides/functions)
- [环境变量最佳实践](https://12factor.net/config)
- [API 密钥管理指南](https://owasp.org/www-community/vulnerabilities/Insecure_Storage_of_Sensitive_Information)

## 联系方式

如有安全问题或疑虑，请联系开发团队。
