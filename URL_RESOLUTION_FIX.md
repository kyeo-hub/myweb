# URL 解析修复说明

## 问题描述

Memos API 返回的某些 URL（如头像 URL、附件 URL）可能是相对路径，而不是完整的 URL。例如：

```json
{
  "avatarUrl": "/o/r/xxx.jpg",
  "externalLink": "/o/r/yyy.jpg"
}
```

这些相对路径无法在浏览器中直接访问，需要拼接完整的 Memos 实例 URL。

## 修复方案

### 1. 添加 URL 解析函数

在 `lib/api/index.ts` 中添加了 `resolveUrl` 函数：

```typescript
function resolveUrl(url: string | null | undefined, baseUrl: string): string | null {
  if (!url) return null;
  
  // 如果已经是完整的 URL（http:// 或 https://），直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // 如果是相对路径，拼接 baseUrl
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  const cleanUrl = url.replace(/^\//, '');
  
  return `${cleanBaseUrl}/${cleanUrl}`;
}
```

### 2. 处理用户头像 URL

在 `getUser` 方法中：

```typescript
const userData = await response.json();

// 处理 avatarUrl：如果是相对路径，拼接完整的 URL
const resolvedAvatarUrl = resolveUrl(userData.avatarUrl, API_CONFIG.memos.baseUrl);
if (resolvedAvatarUrl) {
  console.log(`[API] Resolved avatar URL: ${userData.avatarUrl} -> ${resolvedAvatarUrl}`);
}

return {
  ...userData,
  avatarUrl: resolvedAvatarUrl,
};
```

### 3. 处理附件图片 URL

在 `transformMemoResponse` 方法中：

```typescript
resources: (memo.attachments || []).map((attachment: any) => {
  const externalLink = attachment.externalLink || attachment.content || '';
  const resolvedLink = resolveUrl(externalLink, API_CONFIG.memos.baseUrl);
  return {
    // ...
    blob: {
      // ...
      externalLink: resolvedLink || externalLink, // 如果解析失败，使用原始链接
    },
  };
}),
```

## URL 解析示例

### 示例 1: 完整 URL

**输入：**
```typescript
url = "https://example.com/avatar.jpg"
baseUrl = "https://memos.kyeo.top"
```

**输出：**
```typescript
"https://example.com/avatar.jpg"  // 直接返回，不需要拼接
```

**控制台日志：**
```
[API] User data received: { avatarUrl: "https://example.com/avatar.jpg" }
// 不会显示 "Resolved avatar URL" 日志
```

### 示例 2: 相对路径

**输入：**
```typescript
url = "/o/r/xxx.jpg"
baseUrl = "https://memos.kyeo.top"
```

**输出：**
```typescript
"https://memos.kyeo.top/o/r/xxx.jpg"  // 拼接完整的 URL
```

**控制台日志：**
```
[API] User data received: { avatarUrl: "/o/r/xxx.jpg" }
[API] Resolved avatar URL: /o/r/xxx.jpg -> https://memos.kyeo.top/o/r/xxx.jpg
```

### 示例 3: 无 URL

**输入：**
```typescript
url = null
baseUrl = "https://memos.kyeo.top"
```

**输出：**
```typescript
null  // 返回 null
```

**控制台日志：**
```
[API] User data received: { avatarUrl: null }
[API] User 1 loaded: kyeo (no avatar)
```

## 配置说明

### NEXT_PUBLIC_MEMOS_API_URL

在 `.env.local` 中配置：

```bash
# Memos API 地址（不包含 /api/v1）
NEXT_PUBLIC_MEMOS_API_URL=https://memos.kyeo.top
```

这个配置会自动用于：
- 用户头像 URL 的拼接
- 附件图片 URL 的拼接

## 调试工具

### 1. 访问调试页面

```
http://localhost:3000/debug
```

查看用户信息部分：
- ✅ **完整 URL**: 头像 URL 是完整的，可以直接访问
- ⚠️ **相对路径（已拼接）**: 头像 URL 是相对路径，已自动拼接完整 URL

### 2. 查看控制台日志

**头像 URL 解析：**
```
[API] User data received: { avatarUrl: "/o/r/xxx.jpg" }
[API] Resolved avatar URL: /o/r/xxx.jpg -> https://memos.kyeo.top/o/r/xxx.jpg
[API] User 1 loaded: kyeo (has avatar)
```

**完整 URL（无需解析）：**
```
[API] User data received: { avatarUrl: "https://cdn.example.com/avatar.jpg" }
[API] User 1 loaded: kyeo (has avatar)
// 不会显示 "Resolved avatar URL" 日志
```

### 3. 检查网络请求

打开浏览器开发者工具（F12），查看 Network 标签：

**应该看到：**
- 完整的头像 URL（可以正常加载图片）

**不应该看到：**
- 相对路径的头像 URL（无法加载图片）

## 测试步骤

### 1. 清除缓存

```bash
# 清除浏览器缓存
# 或使用无痕模式访问
```

### 2. 访问页面

```
http://localhost:3000/memos
# 或
http://localhost:3000/debug
```

### 3. 检查头像

应该看到：
- ✅ 用户头像正常显示
- ✅ 说说中的图片附件正常显示

### 4. 检查控制台日志

应该看到：
```
[API] Fetching user: 1 from https://memos.kyeo.top/api/v1/users/1
[API] User data received: { avatarUrl: "/o/r/xxx.jpg" }
[API] Resolved avatar URL: /o/r/xxx.jpg -> https://memos.kyeo.top/o/r/xxx.jpg
[API] User 1 loaded: kyeo (has avatar)
```

## 常见问题

### Q: 为什么头像还是不显示？

**A:** 可能的原因：
1. 用户确实没有设置头像（`avatarUrl` 为 `null` 或 `""`）
   - 查看控制台日志确认
   - 查看调试页面确认

2. Memos 实例的 URL 配置错误
   - 检查 `.env.local` 中的 `NEXT_PUBLIC_MEMOS_API_URL`
   - 确保可以访问 Memos 实例

3. 头像 URL 拼接错误
   - 查看控制台的 "Resolved avatar URL" 日志
   - 确认拼接后的 URL 是否正确

### Q: 如何确认 URL 是否正确？

**A:** 方法：

1. **查看控制台日志**
   - 查找 "Resolved avatar URL" 日志
   - 复制拼接后的 URL，在浏览器中访问

2. **查看调试页面**
   - 访问 `/debug` 页面
   - 查看 "头像 URL" 和 "URL 类型"

3. **检查网络请求**
   - 打开浏览器开发者工具（F12）
   - 查看 Network 标签
   - 找到头像请求，查看 URL 和响应状态

### Q: 附件图片也不显示？

**A:** 可能的原因：
1. 附件 URL 也是相对路径
   - 已自动修复，会拼接完整 URL
   - 查看控制台确认 URL 解析情况

2. 附件不存在或被删除
   - 检查 Memos 管理界面
   - 确认附件是否正常

### Q: 需要配置 CORS 吗？

**A:** 不需要。
- 图片直接从 Memos 实例加载
- 不涉及跨域 API 请求
- 确保 Memos 实例可以访问即可

## 缓存影响

### 已缓存的 URL

如果之前已经缓存了用户信息（包含错误的相对路径 URL），需要：

1. **清除浏览器缓存**
   - 等待 10 分钟缓存自动过期
   - 或刷新页面时清除缓存

2. **清除服务器缓存**
   - 如果部署后发现问题，清除服务器缓存

### 自动更新

缓存过期后（10 分钟），会自动：
- 重新获取用户信息
- 重新解析 URL
- 使用正确的完整 URL

## 相关文档

- `CREATOR_FIELD_FIX.md` - Creator 字段解析修复
- `AVATAR_DEBUG.md` - 头像显示问题排查
- `CACHE_STRATEGY.md` - 缓存策略说明
- `QUICK_START.md` - 快速排查指南

## 总结

### 修复前
- ❌ 相对路径的头像 URL 无法加载
- ❌ 相对路径的附件 URL 无法加载
- ❌ 需要手动拼接 URL

### 修复后
- ✅ 自动识别相对路径和完整 URL
- ✅ 自动拼接完整的 Memos 实例 URL
- ✅ 支持头像和附件图片的 URL 解析
- ✅ 详细的调试日志
- ✅ 调试页面显示 URL 类型

### URL 类型

| 输入 | 输出 | 说明 |
|------|------|------|
| `https://example.com/avatar.jpg` | `https://example.com/avatar.jpg` | 完整 URL，直接返回 |
| `http://example.com/avatar.jpg` | `http://example.com/avatar.jpg` | 完整 URL，直接返回 |
| `/o/r/xxx.jpg` | `https://memos.kyeo.top/o/r/xxx.jpg` | 相对路径，拼接 baseUrl |
| `o/r/xxx.jpg` | `https://memos.kyeo.top/o/r/xxx.jpg` | 相对路径，拼接 baseUrl |
| `null` | `null` | 无 URL，返回 null |
| `undefined` | `null` | 无 URL，返回 null |

现在所有的头像和附件图片都应该可以正常显示了！
