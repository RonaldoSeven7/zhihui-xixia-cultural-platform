# 🎨 智绘西夏 - UI 设计系统

**版本**: V2.0  
**更新时间**: 2026-01-28  
**设计理念**: 数字与历史的融合，西夏文化的当代演绎

---

## 📊 品牌配色系统

### 主色调（严格执行申报书定义）

| 颜色名称 | HEX | HSL | 用途 | 品牌含义 |
|---------|-----|-----|------|---------|
| **西夏赫** | `#C86F45` | `14 56% 53%` | 主色、CTA按钮、品牌标识 | 敦煌壁画的赭石色，承载千年历史 |
| **算力蓝** | `#2A5CAA` | `218 61% 42%` | 辅助色、链接、科技元素 | 数字时代的算力之光 |
| **宣纸白** | `#F5F5F7` | `240 14% 96%` | 页面背景 | 宣纸的温润质感 |

---

### 功能色扩展

| 颜色名称 | CSS 变量 | 说明 |
|---------|---------|------|
| **古纸表面** | `--surface-ancient` | 米白色 `#FAF8F5`，用于文创卡片 |
| **鎏金色** | `--gradient-golden` | 金色渐变，用于特殊按钮边框 |
| **柔和灰** | `--muted` | 用于次要文字 |
| **警告色** | `--destructive` | 用于错误提示 |

---

## 🎭 CSS 变量系统

### 使用方式

```scss
// 在组件中使用
.my-component {
  background: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  border: 1px solid hsl(var(--border));
}
```

---

### 核心变量列表

#### 1. 主色系统

```scss
--primary: 14 56% 53%;           // 西夏赫主色
--primary-hex: #C86F45;          // HEX 格式
--primary-foreground: 0 0% 100%; // 前景色（白色）
--primary-glow: 14 56% 68%;      // 发光效果
--primary-light: 14 56% 63%;     // 浅色变体
--primary-dark: 14 56% 43%;      // 深色变体
```

---

#### 2. 辅助色系统

```scss
--secondary: 218 61% 42%;           // 算力蓝
--secondary-hex: #2A5CAA;           // HEX 格式
--secondary-foreground: 0 0% 100%;  // 前景色（白色）
--secondary-glow: 218 61% 58%;      // 发光效果
```

---

#### 3. 历史质感表面（新增）

```scss
--surface-ancient: 40 25% 97%;                // 古纸表面色
--surface-ancient-foreground: 30 15% 25%;     // 前景色
--surface-ancient-border: 40 20% 85%;         // 边框色
--gradient-ancient: linear-gradient(...);      // 羊皮纸渐变
```

**使用场景**:
- ✅ 文创工坊商品卡片
- ✅ 历史介绍卡片
- ✅ 文物详情页背景
- ✅ 需要历史感的内容区域

---

#### 4. 鎏金渐变（新增）

```scss
--gradient-golden: linear-gradient(135deg,
  hsl(45 100% 65%),   // 亮金
  hsl(40 90% 55%),    // 中金
  hsl(35 85% 60%),    // 暖金
  hsl(45 100% 70%)    // 浅金
);
```

**使用场景**:
- ✅ 磨砂玻璃边框
- ✅ CTA 按钮
- ✅ 重要标题渐变文字
- ✅ 特殊装饰元素

---

## 🌟 设计风格组件

### 1. 历史质感表面（Ancient Surface）

**CSS 类**: `.surface-ancient`

**效果**:
- 米白色底色
- 纸张纹理
- 古旧斑点
- 柔和阴影

**使用示例**:
```tsx
<View className="surface-ancient rounded-2xl p-4">
  <Text>文创商品介绍</Text>
</View>
```

**适用场景**:
- 文创工坊商品卡片
- 历史知识卡片
- 文物详情背景

---

### 2. 磨砂玻璃 + 鎏金边框（Glassmorphism + Golden Border）

**CSS 类**: `.glass-golden`

**效果**:
- 磨砂玻璃背景
- 鎏金色动态边框
- 柔和光晕
- 边框呼吸动画

**使用示例**:
```tsx
<View className="glass-golden rounded-2xl p-4">
  <Text className="gradient-text-golden">创作描述</Text>
  {/* 输入框内容 */}
</View>
```

**适用场景**:
- 输入框容器
- 重要表单区域
- 特殊功能卡片

**技术细节**:
```scss
.glass-golden {
  background: linear-gradient(
    135deg,
    hsl(0 0% 100% / 0.9) 0%,
    hsl(0 0% 100% / 0.7) 100%
  );
  backdrop-filter: blur(20px) saturate(180%);
  border: 2px solid transparent;
  background-image: 
    linear-gradient(hsl(var(--card)), hsl(var(--card))),
    var(--gradient-golden);
  background-origin: border-box;
  background-clip: padding-box, border-box;
  box-shadow: 
    var(--shadow-glass),
    var(--shadow-golden);
}
```

---

### 3. 鎏金渐变文字

**CSS 类**: `.gradient-text-golden`

**效果**: 文字呈现金色渐变

**使用示例**:
```tsx
<Text className="gradient-text-golden font-bold text-2xl">
  智绘西夏
</Text>
```

---

## 🔄 XixiaLoading 组件

### 设计特色

**核心动画**: 西夏文字逐渐浮现 + 呼吸效果

**文字选项**:
- `xia` - 西夏文"夏"
- `fo` - 西夏文"佛"
- `xin` - 西夏文"心"

---

### 基础用法

```tsx
import XixiaLoading from '@/components/XixiaLoading'

// 基础加载
<XixiaLoading 
  visible={loading}
  text="加载中..."
/>

// 全屏加载
<XixiaLoading 
  visible={loading}
  text="灵力汇聚中..."
  character="fo"
  size="large"
  fullscreen
/>

// 小尺寸加载
<XixiaLoading 
  visible={loading}
  character="xin"
  size="small"
/>
```

---

### 完整 API

```typescript
interface XixiaLoadingProps {
  visible?: boolean        // 显示状态（默认 true）
  text?: string           // 加载文案（默认"加载中..."）
  character?: 'xia' | 'fo' | 'xin'  // 文字类型（默认"xia"）
  size?: 'small' | 'medium' | 'large'  // 尺寸（默认"medium"）
  fullscreen?: boolean    // 是否全屏遮罩（默认 false）
}
```

---

### 动画详解

#### 1. 笔画绘制动画

```scss
@keyframes xixia-draw {
  0% {
    stroke-dashoffset: 200;
    opacity: 0;
  }
  30% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  70% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  100% {
    stroke-dashoffset: -200;
    opacity: 0;
  }
}
```

**效果**: 笔画依次浮现，停留，消失，循环往复

---

#### 2. 呼吸动画

```scss
@keyframes xixia-pulse {
  0%, 100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.1);
  }
}
```

**效果**: 文字光晕呼吸效果

---

#### 3. 粒子漂浮

```scss
@keyframes particle-float {
  0% {
    opacity: 0;
    transform: translateY(0) scale(0.8);
  }
  20% {
    opacity: 1;
    transform: translateY(-10px) scale(1);
  }
  80% {
    opacity: 1;
    transform: translateY(-20px) scale(1.2);
  }
  100% {
    opacity: 0;
    transform: translateY(-30px) scale(0.8);
  }
}
```

**效果**: 粒子环绕文字向上漂浮

---

## 🎨 AIGC Studio 页面样式升级

### 优化前后对比

#### 输入框

**优化前**:
```tsx
<View className="bg-input rounded-xl border border-border p-3">
  <Textarea ... />
</View>
```

**优化后**:
```tsx
<View className="glass-golden rounded-2xl p-4">
  <Text className="gradient-text-golden">创作描述</Text>
  <View className="glass-input rounded-xl p-3">
    <Textarea ... />
  </View>
</View>
```

**效果**:
- ✅ 磨砂玻璃容器
- ✅ 鎏金边框动画
- ✅ 渐变标题文字
- ✅ 聚焦时发光效果

---

#### 生成按钮

**优化前**:
```tsx
<Button className="bg-gradient-primary text-white">
  ✨ 注入灵力
</Button>
```

**优化后**:
```tsx
<Button className="xixia-generate-btn">
  {loading ? (
    <View className="flex flex-row items-center">
      <View className="loading-spinner" />
      <Text>灵力汇聚中...</Text>
    </View>
  ) : (
    <Text>✨ 注入灵力</Text>
  )}
</Button>
```

**效果**:
- ✅ 鎏金渐变背景
- ✅ 悬停时光泽扫过动画
- ✅ 按下时弹性反馈
- ✅ 发光阴影效果

---

#### 上传区域

**优化后**:
```tsx
<View className="glass-upload-area border-2 border-dashed">
  <View className="i-mdi-cloud-upload upload-icon" />
  <Text>点击上传参考图片</Text>
</View>
```

**效果**:
- ✅ 磨砂玻璃背景
- ✅ 悬停时上浮动画
- ✅ 图标放大效果
- ✅ 西夏赫色边框

---

## 📐 使用规范

### 1. 何时使用历史质感表面

**✅ 适用场景**:
- 文创商品展示
- 历史文化介绍
- 文物详情页
- 需要历史厚重感的内容

**❌ 不适用场景**:
- 科技感功能（如 AIGC 生成）
- 现代化交互界面
- 数据可视化

---

### 2. 何时使用磨砂玻璃 + 鎏金边框

**✅ 适用场景**:
- 重要输入框（创作描述等）
- 关键功能卡片
- 需要突出的内容区域
- "数字与历史融合"的视觉表达

**❌ 不适用场景**:
- 普通列表项
- 次要信息卡片
- 密集布局区域（视觉过重）

---

### 3. 配色使用原则

#### 主色（西夏赫 #C86F45）

**使用**:
- ✅ CTA 按钮
- ✅ 导航栏
- ✅ 重要图标
- ✅ 链接文字
- ✅ 选中状态

**避免**:
- ❌ 大面积背景
- ❌ 纯文本段落
- ❌ 次要装饰

---

#### 辅助色（算力蓝 #2A5CAA）

**使用**:
- ✅ 科技功能标识
- ✅ 次要按钮
- ✅ 信息提示
- ✅ 链接悬停状态

**避免**:
- ❌ 作为主色使用
- ❌ 与西夏赫同时大量出现

---

#### 古纸表面（米白色 #FAF8F5）

**使用**:
- ✅ 文创卡片背景
- ✅ 历史介绍区域
- ✅ 需要历史感的容器

**避免**:
- ❌ 科技功能界面
- ❌ 现代感设计

---

## 🎯 代码示例

### 示例 1: 文创商品卡片

```tsx
<View className="surface-ancient rounded-2xl p-4 shadow-card">
  <View className="mb-4">
    <Image src={product.image} className="w-full rounded-lg" />
  </View>
  <Text className="text-lg font-bold text-surface-ancient-foreground">
    {product.name}
  </Text>
  <Text className="text-sm text-muted-foreground mt-2">
    {product.description}
  </Text>
  <View className="flex flex-row items-center justify-between mt-4">
    <Text className="text-primary font-bold text-xl">
      ¥{product.price}
    </Text>
    <Button className="bg-gradient-primary text-white">
      立即购买
    </Button>
  </View>
</View>
```

---

### 示例 2: 磨砂玻璃输入表单

```tsx
<View className="glass-golden rounded-2xl p-4">
  <View className="flex flex-row items-center mb-3">
    <View className="i-mdi-creation text-xl text-primary mr-2" />
    <Text className="text-lg font-bold gradient-text-golden">
      创作描述
    </Text>
  </View>
  
  <View className="glass-input rounded-xl p-3">
    <Textarea
      placeholder="描述你的创作..."
      value={prompt}
      onInput={(e) => setPrompt(e.detail.value)}
      maxlength={500}
    />
  </View>
  
  <Text className="text-xs text-muted-foreground mt-2 text-right">
    {prompt.length}/500
  </Text>
</View>
```

---

### 示例 3: 鎏金渐变按钮

```tsx
<Button 
  className="xixia-generate-btn w-full py-4 rounded-xl"
  onClick={handleGenerate}
  disabled={loading}
>
  {loading ? (
    <View className="flex flex-row items-center justify-center">
      <View className="loading-spinner mr-2" />
      <Text className="text-white font-bold">处理中...</Text>
    </View>
  ) : (
    <Text className="text-white font-bold">✨ 开始创作</Text>
  )}
</Button>
```

---

### 示例 4: 西夏 Loading

```tsx
// 页面级 Loading
const [loading, setLoading] = useState(false)

{loading && (
  <XixiaLoading
    visible={loading}
    text="灵力汇聚中..."
    character="fo"
    size="large"
    fullscreen
  />
)}

// 组件内 Loading
<View className="flex items-center justify-center py-8">
  <XixiaLoading
    visible={true}
    text="加载文物数据..."
    character="xia"
    size="medium"
  />
</View>
```

---

## 📊 性能优化建议

### 1. 磨砂玻璃效果

**性能影响**: `backdrop-filter` 较消耗性能

**优化策略**:
- 限制使用数量（每屏不超过 3-5 个）
- 避免在长列表中使用
- 低端设备可降级为普通背景

```scss
// 性能降级方案
@supports not (backdrop-filter: blur(10px)) {
  .glass-golden {
    background: hsl(var(--card));
    border: 2px solid hsl(var(--primary) / 0.3);
  }
}
```

---

### 2. 动画性能

**优化建议**:
- 使用 `transform` 和 `opacity`（GPU 加速）
- 避免动画 `width`、`height`、`margin` 等属性
- 使用 `will-change` 提示浏览器优化

```scss
.xixia-generate-btn {
  will-change: transform, box-shadow;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
```

---

### 3. SVG 动画

**XixiaLoading 性能**:
- ✅ 使用 CSS 动画（非 JS）
- ✅ 简化 SVG 路径
- ✅ 限制同时显示数量

---

## 🎨 设计资源

### Figma 设计稿

**包含内容**:
- 完整配色板
- 组件库
- 页面示例
- 图标集

---

### 字体规范

| 用途 | 字体 | 字重 | 行高 |
|------|------|------|------|
| **标题** | PingFang SC | 600-700 | 1.3 |
| **正文** | PingFang SC | 400 | 1.6 |
| **数字** | SF Pro Display | 500 | 1.4 |
| **代码** | SF Mono | 400 | 1.5 |

---

### 间距规范

| 名称 | 值 | 用途 |
|------|---|------|
| xs | 4px | 极小间距 |
| sm | 8px | 小间距 |
| md | 16px | 标准间距 |
| lg | 24px | 大间距 |
| xl | 32px | 超大间距 |
| 2xl | 48px | 特大间距 |

---

## 🚀 快速开始

### 1. 引入设计系统

设计系统已全局引入，无需额外配置：

```tsx
// app.tsx 已自动引入
import './app.scss'
```

---

### 2. 使用组件

```tsx
// 导入组件
import XixiaLoading from '@/components/XixiaLoading'

// 在页面中使用
function MyPage() {
  const [loading, setLoading] = useState(false)
  
  return (
    <View>
      {/* 页面内容 */}
      
      {/* Loading */}
      <XixiaLoading visible={loading} text="加载中..." />
    </View>
  )
}
```

---

### 3. 应用样式类

```tsx
<View className="surface-ancient rounded-2xl p-4">
  <Text className="gradient-text-golden">标题</Text>
</View>

<View className="glass-golden rounded-2xl p-4">
  <Text>内容</Text>
</View>
```

---

## 📚 相关文档

- `COMPONENT_USAGE_GUIDE.md` - 组件使用指南
- `PERFORMANCE_OPTIMIZATION_COMPLETE.md` - 性能优化
- `PROJECT_ARCHITECTURE.md` - 项目架构

---

**© 2026 智绘西夏 - UI 设计系统 V2.0** ✅
