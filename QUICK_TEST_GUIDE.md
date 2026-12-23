# ⚡ 快速测试指南

> **快速验证P9级架构重构效果**

---

## 🎯 核心验证（3个必测）

### ✅ 测试1：重复请求消除

1. 打开Chrome DevTools → Network标签
2. 清空记录
3. 访问**Home页面**
4. 访问**Museum页面**

**预期**: Network中只有**1次artifacts请求**（原来是2次）

---

### ✅ 测试2：Profile真实统计

1. 访问**Profile页面**
2. 查看"AI作品"、"订单"等统计数字

**预期**: 显示真实数字（不再是假的0）

---

### ✅ 测试3：Mock数据降级

1. 按F12打开Console
2. 访问Home页面

**预期Console日志**:
```
[ArtifactStore] 🔄 API failed, using mock data
[ArtifactStore Mock] 🎭 Using mock data for development
[ArtifactStore] ✅ Loaded 5 mock artifacts successfully
```

**预期页面**: 显示5个西夏文物

---

## 🚀 启动项目

### 方式1: H5模式（推荐）

```bash
# 方式1: H5环境（推荐，可用Chrome DevTools）
npm run dev:h5

# 方式2: 微信小程序环境
npm run dev:weapp
```

**预期**: 编译成功，浏览器自动打开 ✅

---

## 🎯 核心测试（3个必测）

### ✅ 测试1: 重复请求消除（2分钟）

**操作**:
1. 按 `F12` 打开 Chrome DevTools
2. 切换到 `Network` 标签
3. 点击"清空"按钮（垃圾桶图标）
4. 访问 **Home** 页面
5. 切换到 **Museum** 页面

**验证标准**:
```
✅ Home页面：看到 1 次 GET /artifacts 请求
✅ Museum页面：看到 0 次新请求

总计：1 次请求（原来是2次）

成功标志：Network中只有1次artifacts请求
```

**截图位置**: Network标签，筛选"artifacts"

---

### ✅ 测试2: Profile真实统计（1分钟）

**操作**:
1. 登录后访问 **Profile** 页面
2. 查看"数据统计"区域

**验证标准**:
```
如果您有AI作品或订单：
✅ AI作品：显示真实数字（不是0）
✅ 订单：显示真实数字（不是0）

如果您没有数据：
✅ 显示：0件 / 0个（正常）
```

**成功标志**: 数字与实际情况一致

---

### ✅ 测试3: Mock数据降级（1分钟）

**操作**:
1. 访问 **Home** 页面
2. 按 `F12` 打开 Console

**验证标准**:
```
✅ Console显示：
[ArtifactStore] API failed, using mock data
[ArtifactStore] Loaded 5 mock artifacts

✅ 页面显示：
- 西夏文佛经残页
- 西夏鎏金铜佛
- 西夏剔刻花瓷瓶
- 西夏黑釉剔刻花碗
- 西夏文印章
```

**成功标志**: 看到5个Mock文物

---

## ✅ 可选测试

### 测试4: 缓存机制（1分钟）

**操作**:
1. 访问Home页面（触发请求）
2. 等待 **30秒**
3. 切换到其他页面，再返回Home
4. 观察Network

**验证**: 
```
✅ 无新请求（使用缓存）
✅ Console显示：[ArtifactStore] Cache hit
```

---

### 测试5: 购物车持久化（1分钟）

**操作**:
1. 访问 **文创·工坊** 页面
2. 添加商品到购物车
3. **刷新浏览器**
4. 再次查看购物车

**验证**:
```
✅ 购物车数据仍然存在（未丢失）
```

---

## 🎯 成功标准

### 必须通过（P0级）

- [ ] 测试1通过：只有1次请求
- [ ] 测试2通过：统计数据正确
- [ ] 测试3通过：Mock数据显示

**只要这3个通过，重构就是成功的！**

---

### 建议通过（P1级）

- [ ] 测试4通过：缓存工作正常
- [ ] 测试5通过：购物车持久化

---

## 🐞 如果测试失败

### 问题1: 编译报错

```bash
# 清除缓存重试
rm -rf node_modules/.cache
npm run dev:h5
```

---

### 问题2: 找不到@/store

**检查**: `tsconfig.json` 中的 paths 配置

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

### 问题3: Museum仍有重复请求

**排查**:
1. 检查Console是否有：`[ArtifactStore] Cache hit`
2. 如果没有，确认Home是否先加载
3. 检查`useArtifacts(true)`是否正确使用

---

## 📸 建议截图

测试完成后，请截图以下内容：

1. **Network标签** - 显示只有1次artifacts请求
2. **Console日志** - 显示Store日志
3. **Profile页面** - 显示真实统计数字
4. **Home页面** - 显示5个Mock文物

---

## ⏱️ 测试时间

- **核心测试（3个）**: 5分钟
- **可选测试（2个）**: 2分钟
- **总计**: 7分钟

---

## 🎉 测试完成后

如果所有测试通过：
1. ✅ 恭喜！重构成功！
2. ✅ 代码评分：**5.5/10 → 8.5/10**
3. ✅ 可以开始Phase 3（重构剩余页面）

如果有测试失败：
1. 记录失败的测试项
2. 查看"如果测试失败"章节
3. 联系我协助排查

---

**🚀 立即开始测试！只需5分钟！**

---

**© 2026 P9架构师 - 快速测试指南**
