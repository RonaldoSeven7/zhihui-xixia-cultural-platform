# 任务: 智绘西夏 - 世界级文化遗产数字化平台

## 计划
- [x] 步骤1: 设计系统配置
  - [x] 配置新中式赛博配色系统 (西夏赫#C86F45 + 算力蓝#2A5CAA)
  - [x] 添加渐变、阴影、动效等设计tokens
  - [x] 配置微噪点纹理背景
- [x] 步骤2: Supabase后端初始化
  - [x] 初始化Supabase项目
  - [x] 创建数据库表结构 (users/profiles, artifacts, creations, products, orders, refunds)
  - [x] 配置RLS策略和权限
  - [x] 创建图片存储bucket
- [x] 步骤3: Edge Functions开发
  - [x] 微信登录 (wechat-miniprogram-login)
  - [x] 静默登录获取openid (get-wechat-openid)
  - [x] AIGC图片生成 (generate-image)
  - [x] 图片任务查询 (query-image-task)
  - [x] 文本生成 (generate-text)
  - [x] 图片理解分析 (analyze-image)
- [x] 步骤4: 数据库API封装
  - [x] 用户相关API (profiles, auth)
  - [x] 文物相关API (artifacts CRUD)
  - [x] AI作品相关API (creations CRUD, like)
  - [x] 商品相关API (products CRUD)
  - [x] 订单相关API (orders CRUD, status update)
  - [x] 退款相关API (refunds CRUD)
  - [x] 存储相关API (upload, delete, compress)
- [x] 步骤5: 核心页面开发
  - [x] 登录页 (login)
  - [x] 首页 - 全息·西夏 (home)
  - [x] 灵境·智绘 - AIGC创作 (aigc-studio)
  - [x] 全息·博览 - 3D文物浏览 (museum)
  - [x] 文创·工坊 - DIY定制 (diy-shop)
  - [x] 共识·社区 - 社区流 (community)
  - [x] 个人中心 (profile)
  - [x] 我的作品 (my-creations)
  - [x] 作品详情 (creation-detail)
  - [x] 订单列表 (orders)
  - [x] 订单详情 (order-detail)
  - [x] 管理员退款管理 (admin-refunds)
  - [x] 文物详情 (artifact-detail)
  - [x] 商品详情 (product-detail)
- [x] 步骤6: 配置与资源
  - [x] 配置app.config.ts (路由、tabBar、权限)
  - [x] TabBar图标下载与配置
  - [x] 背景图片搜索与集成
- [x] 步骤7: 代码质量检查
  - [x] 运行lint检查
  - [x] 修复所有lint错误
  - [x] 确保代码符合规范
- [x] 步骤8: 移除微信支付功能
  - [x] 删除支付相关Edge Functions
  - [x] 更新文档移除支付引用
  - [x] 验证代码完整性
- [x] 步骤9: 完善核心页面UI
  - [x] 灵境·智绘页面 - 添加完整的AIGC创作界面
  - [x] 全息·博览页面 - 添加文物列表和3D查看功能
  - [x] 文创·工坊页面 - 添加商品列表和定制流程
  - [x] 个人中心页面 - 添加用户信息和功能菜单

## 已完成功能
- ✅ 完整的设计系统(新中式赛博风格)
- ✅ Supabase后端(7个表,2个存储桶,6个Edge Functions)
- ✅ 数据库API封装(完整的CRUD操作)
- ✅ 14个核心页面(完整UI实现)
- ✅ 微信登录和用户名密码登录
- ✅ 图片上传功能(支持压缩和格式转换)
- ✅ AIGC功能(图片生成、文本生成、图片分析)
- ✅ TabBar图标和背景图片
- ✅ 灵境·智绘 - 完整的AIGC创作界面(文生图/图生图模式切换、咒语书预设标签、创作描述输入)
- ✅ 全息·博览 - 文物列表展示、西夏陵号选择、3D查看和语音讲解入口、AR体验提示
- ✅ 文创·工坊 - 商品分类筛选、定制流程说明、商品列表展示、我的创作入口
- ✅ 个人中心 - 用户信息卡片、数据统计、功能菜单、设置选项、管理员入口、退出登录

## 已移除功能
- ❌ 微信支付插件及相关Edge Functions (create-wechat-payment, wechat-payment-callback)
- ❌ 支付流程相关代码引用
- 注: 订单和退款表结构保留,可用于记录用户的文创定制订单信息

## 使用说明
1. **首页**: 展示西夏文化遗产的精美背景和核心功能入口
2. **灵境·智绘**: 
   - 选择文生图或图生图模式
   - 使用咒语书快速添加西夏风格关键词
   - 输入详细的创作描述
   - 点击"注入灵力"开始AI创作(需配置后端API)
3. **全息·博览**:
   - 浏览西夏文物列表
   - 查看文物详细信息
   - 3D模型查看和语音讲解(需配置后端数据)
4. **文创·工坊**:
   - 按分类浏览文创商品
   - 选择商品进行定制
   - 使用AI创作的图案定制文创产品
5. **我的**:
   - 查看个人信息和统计数据
   - 访问我的作品、订单、收藏等功能
   - 管理员可访问退款管理面板

## 后端配置说明
当前页面已实现完整UI,但部分功能需要配置后端才能正常使用:
1. **AIGC功能**: 需要在Supabase Secrets中配置AI服务的API密钥
2. **文物数据**: 需要在数据库的artifacts表中添加文物数据
3. **商品数据**: 需要在数据库的products表中添加商品数据
4. **图片存储**: 已配置Supabase Storage,可直接使用上传功能

## 待完善功能(后续迭代)
- ⏳ AIGC创作页面的完整UI实现
  - Prompt助手组件
  - 图片生成进度显示
  - 风格重绘和精绘功能
  - 图生图模式
- ⏳ 3D文物查看器集成
  - WebGL 3D模型加载
  - 旋转、缩放交互
  - 热点标注和语音播放
  - AR功能(XR-frame)
- ⏳ 文创DIY完整流程
  - 3D商品预览
  - 图片拖拽调整
  - 实时渲染
- ⏳ 社区作品流完整实现
  - 瀑布流布局
  - 点赞和评论
  - 作品分享
- ⏳ 地图集成
  - 腾讯地图SDK
  - 景点标记
  - 导航功能
- ⏳ 性能优化
  - CDN配置
  - 图片懒加载
  - 分包加载
  - 低端机型优化
- ⏳ 退款审核流程
  - 管理员审核界面
  - 退款状态流转
  - 微信退款API调用

## 技术栈
- 前端: Taro + React + TypeScript + TailwindCSS
- 后端: Supabase (PostgreSQL + Edge Functions)
- 存储: Supabase Storage
- AI: 图片生成、文本生成、多模态理解

## 项目信息
- Supabase项目ID: supabase273342649157599232
- Supabase端点: https://backend.appmiaoda.com/projects/supabase273342649157599232
- 设计主色: #C86F45 (西夏赫)
- 设计辅助色: #2A5CAA (算力蓝)
- 背景色: #F5F5F7 (宣纸白)

## 注意事项
- 本项目对标腾讯云游敦煌,需要世界级水准的设计美学与交互体验
- 新中式赛博风格:宋代极简美学 + 现代科技感
- 所有页面需要平滑过渡动效和视差滚动效果
- 图片上传需要自动压缩和格式转换
- 支持微信登录和用户名密码登录两种方式
