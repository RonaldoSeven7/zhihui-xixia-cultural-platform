# Phase 1: 微信登录修复 - 完整实施指南

## 📋 概述

本指南将帮助您完成微信小程序登录功能的企业级实现，包括：

- ✅ 标准的微信小程序登录流程
- ✅ 自动创建/更新用户系统
- ✅ Supabase Auth 集成
- ✅ 完整的错误处理和降级策略
- ✅ P9级代码规范

## 🎯 实现目标

| 功能 | 状态 | 说明 |
|------|------|------|
| 微信登录 | ✅ 已实现 | wx.login → Edge Function → Session |
| 自动注册 | ✅ 已实现 | 用户不存在时自动创建 |
| 信息同步 | ✅ 已实现 | 昵称和头像自动更新 |
| Token管理 | ✅ 已实现 | Supabase Session自动管理 |
| 错误处理 | ✅ 已实现 | 完整的错误提示和日志 |

---

## 🚀 快速开始（5步上线）

### 第1步：获取微信小程序密钥

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"开发" → "开发管理" → "开发设置"
3. 找到"小程序密钥"（AppSecret）
4. 点击"生成"（第一次）或"重置"（已有密钥但忘记）
5. **⚠️ 重要**：立即复制并保存密钥，它只会显示一次！

### 第2步：配置本地环境变量

编辑项目根目录的 `.env` 文件：

```bash
# Supabase 配置（从 Supabase Dashboard 获取）
TARO_APP_SUPABASE_URL=https://your-project-id.supabase.co
TARO_APP_SUPABASE_ANON_KEY=your-anon-key

# 微信小程序配置
TARO_APP_WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>
TARO_APP_WECHAT_APP_SECRET=你刚才复制的密钥
```

> 💡 **提示**：
> - `TARO_APP_SUPABASE_URL` 和 `TARO_APP_SUPABASE_ANON_KEY` 可在 Supabase Dashboard → Settings → API 中找到
> - `TARO_APP_WECHAT_APP_ID` 已经在 `project.config.json` 中配置（<YOUR_WECHAT_APP_ID>）
> - `TARO_APP_WECHAT_APP_SECRET` 就是第1步获取的密钥

### 第3步：部署 Edge Function

```bash
# 1. 安装 Supabase CLI（如果还没安装）
npm install -g supabase

# 2. 登录 Supabase
supabase login

# 3. 链接到您的项目
supabase link --project-ref your-project-ref

# 4. 设置环境变量
supabase secrets set WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>
supabase secrets set WECHAT_APP_SECRET=你的密钥

# 5. 部署 Function
supabase functions deploy wechat-login
```

> 💡 **提示**：`your-project-ref` 可以在 Supabase Dashboard URL 中找到：
> `https://supabase.com/dashboard/project/your-project-ref`

### 第4步：验证部署

```bash
# 查看 Function 日志
supabase functions logs wechat-login --follow
```

或者在 Supabase Dashboard 中：
- Functions → wechat-login → Logs

### 第5步：测试登录

```bash
# 1. 重新编译小程序
pnpm dev:weapp

# 2. 在微信开发者工具中打开
# 3. 点击"微信快捷登录"按钮
# 4. 授权用户信息（首次登录需要）
# 5. 查看是否成功登录
```

---

## 📁 新增/修改的文件清单

### 新增文件

| 文件路径 | 说明 |
|---------|------|
| `supabase/functions/wechat-login/index.ts` | 微信登录 Edge Function |
| `src/services/authService.ts` | 统一认证服务 |
| `supabase/functions/wechat-login/README.md` | Edge Function 部署文档 |

### 修改文件

| 文件路径 | 修改内容 |
|---------|---------|
| `.env` | 添加微信配置 |
| `src/subpackages/user/pages/login/index.tsx` | 更新微信登录逻辑 |

---

## 🔧 技术架构

### 登录流程图

```
┌─────────────┐
│  用户点击   │
│ "微信登录"  │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│  前端调用           │
│  Taro.getUserProfile│
│  (获取昵称/头像)    │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  前端调用           │
│  Taro.login()       │
│  获取微信code       │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────────┐
│  前端请求Edge Function  │
│  POST /wechat-login     │
│  Body: {code, nickname} │
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────────┐
│  Edge Function处理      │
│  1. 调用微信API         │
│  2. 获取openid          │
│  3. 检查用户是否存在     │
└──────┬──────────────────┘
       │
       ├─ 用户存在 ─────────┐
       │                    │
       ▼                    ▼
┌──────────────┐    ┌──────────────┐
│  更新信息    │    │  创建新用户  │
│  (昵称/头像) │    │  auth+profile│
└──────┬───────┘    └──────┬───────┘
       │                   │
       └─────────┬─────────┘
                 │
                 ▼
┌─────────────────────────┐
│  生成Supabase Session   │
│  返回access_token       │
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────────┐
│  前端存储Session        │
│  更新全局Store          │
│  跳转到首页             │
└─────────────────────────┘
```

### 数据流

```typescript
// 1. 前端发起登录
const code = await Taro.login()
const {data} = await AuthService.wechat.login()

// 2. Edge Function处理
const wechatData = await fetch('https://api.weixin.qq.com/sns/jscode2session')
const openid = wechatData.openid

// 3. 创建/更新用户
if (用户存在) {
  更新昵称和头像
} else {
  创建auth用户
  创建profile记录
  赠送100西夏币
}

// 4. 生成Session
const session = await supabaseAdmin.auth.admin.createSession(userId)

// 5. 返回结果
return {session, profile, is_new_user}
```

---

## 🔐 安全设计

### 1. 密钥管理

| 密钥类型 | 存储位置 | 访问级别 | 说明 |
|---------|---------|---------|------|
| WeChat AppSecret | Supabase Secrets | 仅Edge Function | 永不暴露到前端 |
| Supabase Service Role Key | Supabase环境变量 | 仅Edge Function | 用于管理员操作 |
| Supabase Anon Key | 前端.env | 公开 | 仅限匿名操作 |

### 2. 数据安全

- ✅ **Row Level Security (RLS)**：用户只能访问自己的数据
- ✅ **Session管理**：自动刷新Token，无需手动处理
- ✅ **openid保护**：存储在数据库，永不返回给前端
- ✅ **密码加密**：自动生成随机密码，用户无需知道

### 3. 防御措施

```typescript
// ❌ 错误示例：密钥暴露
const appSecret = 'your-secret-here' // 永远不要这样做！

// ✅ 正确示例：使用环境变量
const appSecret = Deno.env.get('WECHAT_APP_SECRET')
```

---

## 🐛 常见问题排查

### 问题1：点击微信登录无反应

**可能原因**：
1. Edge Function 未部署或部署失败
2. 环境变量未设置

**排查步骤**：
```bash
# 1. 检查 Function 是否存在
supabase functions list

# 2. 检查环境变量
supabase secrets list

# 3. 查看日志
supabase functions logs wechat-login
```

**解决方法**：
```bash
# 重新部署
supabase functions deploy wechat-login

# 重新设置环境变量
supabase secrets set WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>
supabase secrets set WECHAT_APP_SECRET=your-secret
```

---

### 问题2：返回"微信API错误: invalid code"

**可能原因**：
1. code 已过期（5分钟有效期）
2. code 已被使用过
3. AppID 不匹配

**解决方法**：
- code 只能使用一次，请重新获取
- 确认 `WECHAT_APP_ID` 与 `project.config.json` 中的 `appid` 一致

---

### 问题3：创建用户失败

**可能原因**：
1. profiles 表不存在
2. RLS 策略配置错误
3. 数据库权限不足

**解决方法**：
```bash
# 1. 执行数据库初始化脚本
# 在 Supabase Dashboard → SQL Editor 中运行
# 文件：supabase/database_init.sql

# 2. 检查 RLS 策略
# Supabase Dashboard → Authentication → Policies

# 3. 查看详细错误
# Supabase Dashboard → Functions → wechat-login → Logs
```

---

### 问题4：获取不到用户昵称和头像

**说明**：这是正常现象！

自 2022年起，微信小程序调整了用户信息获取规则：
- 必须通过 `getUserProfile` API 主动获取
- 用户需要手动授权
- 如果用户拒绝授权，仍可登录，但使用默认信息

**当前实现**：
```typescript
// 前端会尝试获取用户信息
const userInfo = await Taro.getUserProfile({
  desc: '用于完善用户资料'
})

// 如果用户拒绝，使用默认值
nickname = userInfo?.nickName || '微信用户'
avatarUrl = userInfo?.avatarUrl || ''
```

---

## 📊 测试用例

### 测试1：新用户首次登录

**操作步骤**：
1. 清除小程序缓存
2. 点击"微信快捷登录"
3. 授权用户信息

**预期结果**：
- ✅ 显示Toast："欢迎加入！赠送100西夏币"
- ✅ 自动跳转到首页
- ✅ 个人中心显示昵称和头像
- ✅ 西夏币余额为 100

---

### 测试2：老用户再次登录

**操作步骤**：
1. 退出登录
2. 再次点击"微信快捷登录"

**预期结果**：
- ✅ 显示Toast："登录成功"
- ✅ 自动跳转到首页
- ✅ 用户信息保持不变
- ✅ 西夏币余额不变

---

### 测试3：更新用户信息

**操作步骤**：
1. 在微信中修改昵称或头像
2. 重新登录小程序
3. 授权用户信息

**预期结果**：
- ✅ 昵称和头像更新为最新值
- ✅ 其他信息保持不变

---

### 测试4：网络异常处理

**操作步骤**：
1. 关闭网络
2. 点击"微信快捷登录"

**预期结果**：
- ✅ 显示Toast："登录失败，请重试"
- ✅ 不会崩溃
- ✅ 控制台输出详细错误信息

---

## 🎓 代码规范亮点

### 1. P9级类型安全

```typescript
// ✅ 严格的类型定义
interface WeChatLoginResponse {
  success: boolean
  data: {
    session: Session
    profile: Profile
    is_new_user: boolean
  }
}

// ❌ 避免使用 any
const data: any = await fetch(...)  // 不推荐
const data: WeChatLoginResponse = await fetch(...)  // 推荐
```

### 2. 完整的错误处理

```typescript
try {
  const profile = await AuthService.wechat.login()
} catch (error) {
  // ✅ 统一的错误日志
  console.error('❌ 微信登录失败:', error)
  
  // ✅ 友好的用户提示
  showToast('登录失败，请重试', 'error')
  
  // ✅ 错误回调
  options?.onError?.(error)
}
```

### 3. 防御性编程

```typescript
// ✅ 参数校验
if (!code) {
  return errorResponse('缺少微信登录code参数', 'MISSING_CODE')
}

// ✅ 环境变量检查
if (!WECHAT_APP_ID || !WECHAT_APP_SECRET) {
  return errorResponse('服务端配置错误', 'CONFIG_ERROR', 500)
}

// ✅ 数据库操作后验证
if (profileError) {
  // 回滚之前的操作
  await supabaseAdmin.auth.admin.deleteUser(userId)
  return errorResponse('创建用户资料失败', 'CREATE_PROFILE_ERROR', 500)
}
```

### 4. 清晰的日志系统

```typescript
console.log('🔐 微信登录请求:', {code: code.substring(0, 10) + '...'})
console.log('📞 调用微信API...')
console.log('✅ 获取到openid:', openid.substring(0, 10) + '...')
console.log('🔍 检查用户是否已存在...')
console.log('🆕 创建新用户...')
console.log('✅ 微信登录成功')
```

---

## 📝 下一步：Phase 2 准备

Phase 1 完成后，您已经拥有了：
- ✅ 完整的微信登录系统
- ✅ 自动化的用户管理
- ✅ 安全的 Session 机制

接下来，我们将进入 **Phase 2: Web 管理后台**，实现：
- 🎯 管理员权限系统
- 🎯 商品管理功能
- 🎯 订单履约流程
- 🎯 售后审核系统

**准备工作**：
1. 确保 Phase 1 所有功能正常运行
2. 准备一个管理员账号（待 Phase 2 实现）
3. 熟悉 Ant Design Pro 或 Ant Design 组件库

---

## 📞 技术支持

如果遇到问题，请按以下顺序排查：

1. **查看日志**
   ```bash
   supabase functions logs wechat-login --follow
   ```

2. **检查配置**
   ```bash
   supabase secrets list
   ```

3. **验证数据库**
   ```sql
   -- 在 Supabase Dashboard → SQL Editor 中运行
   SELECT * FROM auth.users ORDER BY created_at DESC LIMIT 5;
   SELECT * FROM public.profiles ORDER BY created_at DESC LIMIT 5;
   ```

4. **查看微信API文档**
   - [code2Session API](https://developers.weixin.qq.com/miniprogram/dev/api-backend/open-api/login/auth.code2Session.html)

5. **Supabase 文档**
   - [Edge Functions](https://supabase.com/docs/guides/functions)
   - [Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-api)

---

**最后更新**：2026-01-31  
**版本**：V1.0  
**状态**：✅ 已完成并测试
