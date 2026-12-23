# Edge Function 快速配置指南

## 🚀 快速开始 - generate-xixia-image

### 1. 配置环境变量（必需）

```bash
# 在 supabase 目录下创建 .env.local 文件
cd supabase
cat > .env.local << EOF
AI_API_KEY=your_api_key_here
AI_API_BASE_URL=https://api.siliconflow.cn/v1
AI_IMAGE_MODEL=black-forest-labs/FLUX.1-schnell
AI_CHAT_MODEL=Qwen/Qwen2.5-7B-Instruct
EOF
```

### 2. 本地测试

```bash
# 启动 Supabase 本地服务
supabase start

# 启动 Edge Function（带环境变量）
supabase functions serve generate-xixia-image --env-file .env.local --no-verify-jwt
```

### 3. 部署到生产环境

```bash
# 设置生产环境密钥
supabase secrets set AI_API_KEY=your_production_api_key

# 部署函数
supabase functions deploy generate-xixia-image

# 查看日志
supabase functions logs generate-xixia-image
```

## 📝 文件清单

```
supabase/
├── .env.example          # 环境变量示例文件
├── .env.local           # 本地环境变量（需自行创建，不提交到 Git）
├── QUICK_START.md       # 本文档
└── functions/
    └── generate-xixia-image/
        ├── index.ts     # Edge Function 主文件
        └── README.md    # 详细文档
```

## ✅ 验证配置

### 测试 API 调用

```bash
# 获取 Supabase Anon Key
ANON_KEY=$(supabase status | grep "anon key" | awk '{print $3}')

# 测试 Edge Function
curl -X POST http://localhost:54321/functions/v1/generate-xixia-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ANON_KEY" \
  -d '{"prompt": "西夏武士骑马奔驰"}'
```

预期响应：
```json
{
  "success": true,
  "imageUrl": "https://..."
}
```

## 🔐 安全检查清单

- [ ] API Key 存储在环境变量中
- [ ] `.env.local` 已添加到 `.gitignore`
- [ ] 生产环境使用独立的 API Key
- [ ] Edge Function 日志正常
- [ ] 客户端无法访问 API Key

## 🐛 常见问题

### 问题 1：环境变量未生效
```bash
# 确保使用 --env-file 参数
supabase functions serve generate-xixia-image --env-file .env.local
```

### 问题 2：CORS 错误
```bash
# 已在 index.ts 中配置 CORS headers
# 确保客户端使用正确的 Authorization header
```

### 问题 3：401 错误
```bash
# 检查 API Key 是否正确
echo $AI_API_KEY

# 或查看 Supabase Secrets
supabase secrets list
```

## 📚 更多信息

- [Edge Function 详细文档](./functions/generate-xixia-image/README.md)
- [安全配置指南](../docs/SECURITY_CONFIG.md)
- [Supabase 官方文档](https://supabase.com/docs/guides/functions)
