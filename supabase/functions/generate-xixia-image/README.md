# generate-xixia-image

西夏风格 AI 图片生成服务 - Supabase Edge Function

## 功能说明

这个 Edge Function 作为后端代理，安全地调用 OpenAI 兼容 API 生成西夏风格图片。

### 安全设计

- ✅ API 密钥存储在服务端环境变量，不会暴露在客户端
- ✅ 客户端通过 Supabase 认证机制调用
- ✅ 所有敏感操作在服务端完成
- ✅ 提示词优化逻辑在后端执行

## 环境变量配置

在 Supabase 项目设置中配置以下环境变量：

```bash
AI_API_KEY=your_api_key_here
AI_API_BASE_URL=https://api.siliconflow.cn/v1
AI_IMAGE_MODEL=black-forest-labs/FLUX.1-schnell
```

### 本地开发配置

1. 复制 `supabase/.env.example` 为 `supabase/.env.local`
2. 填入真实的 API Key
3. 启动本地 Supabase 服务

### 生产环境配置

在 Supabase Dashboard 中配置：
1. 进入项目设置 → Edge Functions → Secrets
2. 添加 `AI_API_KEY` 变量
3. 保存并重新部署函数

## API 接口

### 请求

```typescript
POST /generate-xixia-image

{
  "prompt": "党项武士骑马奔驰在贺兰山下"
}
```

### 响应

成功:
```json
{
  "success": true,
  "imageUrl": "https://..."
}
```

失败:
```json
{
  "success": false,
  "error": "错误信息"
}
```

## 提示词优化

函数会自动为用户输入添加西夏风格前缀：
- `Western Xia Dynasty style`
- `mural art`
- `historical texture`
- `8k resolution`
- `high quality`
- `detailed artwork`

## 调用示例

在前端代码中通过 Supabase Client 调用：

```typescript
import {supabase} from '../client/supabase'

const {data, error} = await supabase.functions.invoke('generate-xixia-image', {
  body: {
    prompt: '党项武士骑马奔驰在贺兰山下'
  }
})

if (error) {
  console.error('调用失败:', error)
} else {
  console.log('生成的图片:', data.imageUrl)
}
```

## 部署

```bash
# 部署到 Supabase
supabase functions deploy generate-xixia-image

# 查看日志
supabase functions logs generate-xixia-image
```

## 技术栈

- Deno Runtime
- OpenAI 兼容图像 API（默认 FLUX.1-schnell）
- Supabase Edge Functions
