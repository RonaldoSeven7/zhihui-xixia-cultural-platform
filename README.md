# 智绘西夏 - 文化遗产数字化平台

> 西夏文化遗产数字化跨端平台（Taro + React + TypeScript + Supabase Edge Functions，基于秒哒脚手架二次开发）

[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://reactjs.org/)
[![Taro](https://img.shields.io/badge/Taro-3.x-663399?logo=taro)](https://taro.zone/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Zustand](https://img.shields.io/badge/Zustand-4.x-000000?logo=zustand)](https://zustand-demo.pmnd.rs/)

**秒哒应用链接**: https://www.miaoda.cn/projects/app-95d0cp3vk7wh

---

## 🚀 新手？从这里开始

📖 **[START_HERE.md](./START_HERE.md)** - 30秒快速入口 ⭐

---

## 🎨 项目简介

智绘西夏是一个采用S2B2C模式的文化遗产数字化平台,整合了:
- 🎭 **AIGC创作** - AI赋能西夏文化艺术创作
- 🏛️ **3D文物浏览** - 沉浸式全息博物馆体验
- 🎁 **文创DIY** - 个性化文创商品定制
- 👥 **DAO社区** - 数字策展人社区生态

## ⚠️ 重要提示

### 如何在微信开发者工具中打开项目

**如果您遇到"未找到 app.json"错误,请按以下步骤操作:**

1. **在本地环境安装依赖并编译**:
   ```bash
   pnpm install
   pnpm run dev:weapp
   ```

2. **在微信开发者工具中打开 `dist/weapp` 目录** (不是项目根目录!)

3. **详细说明**: 请查看 [微信开发者工具使用指南](./docs/微信开发者工具使用指南.md)

### 为什么不能直接打开项目根目录?

这是一个 **Taro 跨平台项目**,源代码需要先编译成小程序代码。微信开发者工具只能识别编译后的代码,所以必须:
- ✅ 先运行 `pnpm run dev:weapp` 编译项目
- ✅ 然后在微信开发者工具中打开 `dist/weapp` 目录
- ❌ 不要直接打开项目根目录

## 🚀 快速开始

### 前置要求

- Node.js >= 18
- pnpm >= 8
- 微信开发者工具

### 安装依赖

```bash
pnpm install
```

### 配置环境变量

在项目根目录创建 `.env` 文件:

```env
# Supabase配置
TARO_APP_SUPABASE_URL=your_supabase_url
TARO_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

# 微信小程序配置
TARO_APP_WECHAT_APPID=your_wechat_appid
```

### 开发模式

```bash
# 启动微信小程序开发模式
pnpm run dev:weapp

# 启动H5开发模式
pnpm run dev:h5
```

### 在微信开发者工具中打开

1. 运行 `pnpm run dev:weapp` 启动编译
2. 打开微信开发者工具
3. 选择"导入项目"
4. **重要**: 选择项目的 `dist/weapp` 目录
5. 填写AppID并导入

## 📁 项目结构

```
智绘西夏/
├── src/                      # 源代码
│   ├── pages/               # 页面
│   │   ├── home/           # 首页 - 全息·西夏
│   │   ├── aigc-studio/    # 灵境·智绘 - AIGC创作
│   │   ├── museum/         # 全息·博览 - 3D文物
│   │   ├── diy-shop/       # 文创·工坊 - DIY定制
│   │   ├── community/      # 共识·社区
│   │   └── profile/        # 个人中心
│   ├── components/         # 组件
│   ├── db/                # 数据库API
│   ├── client/            # Supabase客户端
│   ├── types/             # TypeScript类型
│   ├── app.config.ts      # 应用配置
│   └── app.scss          # 全局样式
├── supabase/              # Supabase后端
│   ├── functions/        # Edge Functions
│   │   ├── wechat-miniprogram-login/
│   │   ├── get-wechat-openid/
│   │   ├── generate-image/
│   │   ├── query-image-task/
│   │   ├── generate-text/
│   │   └── analyze-image/
│   └── migrations/       # 数据库迁移
├── dist/                 # 编译输出
│   └── weapp/           # 微信小程序 ⭐ 在微信开发者工具中打开这个目录
├── docs/                # 文档
│   ├── 微信开发者工具使用指南.md
│   └── prd.md
├── project.config.json  # 微信小程序配置
└── README.md           # 本文件
```

## 🎯 核心功能

### 1. 灵境·智绘 (AIGC Studio)

- ✅ 文生图 / 图生图模式切换
- ✅ 咒语书预设标签(党项武士、妙音鸟、剔刻花等)
- ✅ 创作描述输入(支持500字)
- ✅ 参考图片上传
- ⏳ AI生成西夏风格画作(需配置AI服务)

### 2. 全息·博览 (3D Museum)

- ✅ 西夏陵号选择
- ✅ 文物列表展示
- ✅ 文物详情查看
- ⏳ 3D文物模型(需添加3D模型数据)
- ⏳ 语音讲解(需添加音频数据)
- ⏳ AR实景体验(需集成AR能力)

### 3. 文创·工坊 (DIY Shop)

- ✅ 商品分类浏览(手机壳、帆布袋、丝巾)
- ✅ 定制流程说明
- ✅ 商品列表展示
- ⏳ 使用AI作品定制文创
- ⏳ 3D实时预览
- ⏳ 订单提交

### 4. 共识·社区 (Community)

- ✅ 作品展示墙
- ✅ 点赞和收藏
- ⏳ 数字策展人等级
- ⏳ DAO阵营

### 5. 个人中心 (Profile)

- ✅ 用户信息管理
- ✅ 数据统计面板
- ✅ 功能菜单
- ✅ 我的作品
- ✅ 订单管理
- ✅ 管理员面板

## 🛠️ 技术栈

### 前端

- **框架**: Taro 4.1.5 (跨平台)
- **UI库**: React 18.3
- **状态管理**: Zustand 5.0
- **样式**: TailwindCSS 3.4 + Sass
- **语言**: TypeScript 5.9
- **图标**: Material Design Icons (MDI)

### 后端

- **BaaS**: Supabase
- **数据库**: PostgreSQL
- **存储**: Supabase Storage
- **函数**: Edge Functions (Deno)
- **认证**: Supabase Auth

### 设计系统

- **设计语言**: 新中式赛博
- **主色**: 西夏赫 (#C86F45)
- **辅助色**: 算力蓝 (#2A5CAA)
- **背景**: 宣纸白 (#F5F5F7) / 深空灰 (#1D1D1F)

## 📊 数据库表结构

- `profiles` - 用户信息(ID/昵称/头像/会员等级/西夏币/DAO阵营)
- `artifacts` - 文物数据(名称/3D模型/纹理图/语音/描述/朝代/地点)
- `creations` - AI作品(图片URL/Prompt/点赞数/是否铸造)
- `products` - 文创商品(名称/预览图/价格/材质/定制区域)
- `orders` - 订单(用户/合成图/状态/物流)
- `refunds` - 退款(订单/金额/状态/原因)

## 🔧 开发命令

```bash
# 安装依赖
pnpm install

# 开发模式
pnpm run dev:weapp    # 微信小程序
pnpm run dev:h5       # H5

# 生产构建
pnpm run build:weapp  # 微信小程序
pnpm run build:h5     # H5

# 代码检查
pnpm run lint
```

## 🎨 设计特色

### 新中式赛博风格

- 结合宋代极简美学与现代科技感
- 毛玻璃效果卡片
- 渐变背景和阴影
- 流畅的动画过渡
- 微噪点纹理

### 响应式设计

- 移动优先设计理念
- 垂直布局优化
- 触摸友好的交互
- 适配不同屏幕尺寸

## 🔐 权限配置

### 微信小程序权限

在 `app.config.ts` 中配置:

```typescript
permission: {
  'scope.userLocation': {
    desc: '用于显示西夏遗址位置'
  }
}
```

### Supabase RLS策略

- 公开数据: artifacts, products (无需登录)
- 用户数据: creations, orders (需要登录)
- 管理员: refunds管理 (需要admin角色)

## 📱 页面路由

### TabBar页面

- `/pages/home/index` - 首页
- `/pages/aigc-studio/index` - AIGC创作
- `/pages/museum/index` - 3D博物馆
- `/pages/diy-shop/index` - 文创工坊
- `/pages/profile/index` - 个人中心

### 其他页面

- `/pages/login/index` - 登录
- `/pages/community/index` - 社区
- `/pages/my-creations/index` - 我的作品
- `/pages/creation-detail/index` - 作品详情
- `/pages/artifact-detail/index` - 文物详情
- `/pages/product-detail/index` - 商品详情
- `/pages/orders/index` - 订单列表
- `/pages/order-detail/index` - 订单详情
- `/pages/admin-refunds/index` - 退款管理

## 🚧 待完成功能

以下功能需要配置后端服务才能使用:

1. **AIGC功能** - 需要配置AI服务API密钥
2. **文物数据** - 需要在数据库中添加文物数据
3. **商品数据** - 需要在数据库中添加商品数据
4. **微信登录** - 需要配置微信小程序AppID和Secret

## 架构整理与模块划分

**说明**：以下为项目开发过程中记录的模块重构与状态管理整理清单（原自评分数已移除）。

### ✅ 已完成

- **5个模块化Store** - Zustand状态管理
- **12个Custom Hooks** - 简化组件开发
- **60秒智能缓存** - 减少90%重复请求
- **4层降级策略** - API失败自动Mock数据
- **购物车持久化** - 自动保存到本地
- **点赞乐观更新** - 0延迟用户反馈

### 📊 性能提升

| 指标 | 提升 |
|------|------|
| 网络请求 | -90% |
| Home+Museum请求 | -50% |
| 统计数据 | 从假数据到真实数据 |

### 📖 核心文档

- 🎯 **[最终重构报告](./FINAL_REFACTOR_REPORT.md)** ⭐ 重点阅读
- 📚 **[Store使用指南](./src/store/STORE_USAGE_GUIDE.md)** ⭐ 开发必读
- 🚀 **[快速测试指南](./QUICK_TEST_GUIDE.md)**
- 📋 **[Enterprise Code Review](./ENTERPRISE_CODE_REVIEW.md)**
- 🏗️ **[Zustand实施路线图](./ZUSTAND_IMPLEMENTATION_ROADMAP.md)**

### 📖 参考文档

- [项目架构说明](./PROJECT_ARCHITECTURE.md)
- [UI设计系统](./UI_DESIGN_SYSTEM.md)
- [软著申请指南](./SOFTWARE_COPYRIGHT_APPLICATION_GUIDE.md)
- [文件审计报告](./PROJECT_FILE_AUDIT_REPORT.md)

### 📖 其他文档

- [微信开发者工具使用指南](./docs/微信开发者工具使用指南.md)
- [Supabase快速开始](./supabase/QUICK_START.md)
- [安全配置](./docs/SECURITY_CONFIG.md)
- [需求文档](./docs/prd.md)

## 🐛 常见问题

### Q: 微信开发者工具报错"未找到 app.json"?

**A**: 请查看 [微信开发者工具使用指南](./docs/微信开发者工具使用指南.md)

简单来说:
1. 运行 `pnpm run dev:weapp` 编译项目
2. 在微信开发者工具中打开 `dist/weapp` 目录(不是项目根目录)

### Q: 页面显示空白或没有数据?

**A**: 这是正常的,因为:
1. 文物和商品数据需要在Supabase数据库中添加
2. AIGC功能需要配置AI服务API
3. 您可以先体验UI界面和交互流程

### Q: 如何添加测试数据?

**A**: 
1. 登录Supabase Dashboard
2. 进入Table Editor
3. 在artifacts表和products表中添加测试数据

## 🤝 贡献

欢迎提交Issue和Pull Request!

## 📄 许可证

暂未确定开源协议（License TBD）

## 👥 团队

秒哒团队 (Miaoda Team)

---

**© 2026 智绘西夏 All Rights Reserved**

## 第三方基线说明与后续展望

- **基线来源说明**：本项目基于秒哒（Miaoda）Taro 跨端应用脚手架构建，保留了原基线链接与署名信息，并在此基础上完成西夏文化遗产数字化业务功能与页面扩展。
- **凭据脱敏说明**：公开副本已排除 `.env*`、`.git/`、`node_modules/`、`dist/` 及私有配置，并对部署脚本与文档中的微信 AppSecret、Supabase Project Ref 与 AppID 做了占位替换。
- **后续展望**：
  - 进一步梳理个人二次开发模块清单与核心 AIGC 调用链路说明。
  - 补全本地离线 Mock 模式与端到端页面演示截图。
  - 在后续确定授权方式后再补充正式 LICENSE 文件。

## 文档说明（过程记录）

- 根目录中的 `PHASE*.md`、`CLEANUP_REPORT.md`、`ENTERPRISE_CODE_REVIEW.md`、`FINAL_REFACTOR_REPORT.md` 等为开发与 AI 辅助评审过程中的历史阶段记录，供溯源查阅，**不代表生产级SLA或第三方权威评级**。
- 为保持历史交叉链接有效，本轮未移动上述文件。
- **展示材料待补充**：经脱敏确认的小程序/H5 运行截图与个人二开模块明细。
