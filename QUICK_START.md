# 头像显示问题 - 快速排查指南

## 立即检查

### 1. 访问调试页面
```
http://localhost:3000/debug
# 或你的域名
https://kyeo.top/debug
```

查看：
- ✅ Memos 是否加载成功
- ✅ 用户信息是否获取
- ✅ 头像 URL 是否存在

### 2. 打开浏览器控制台
按 `F12` 打开开发者工具，切换到 `Console` 标签

**首次加载会看到：**
```
[Cache] Miss for key: user:1, fetching...
[API] Fetching user: 1 from https://memos.kyeo.top/api/v1/users/1
[API] User 1 loaded: kyeo (no avatar)
```

**刷新后（10分钟内）会看到：**
```
[Cache] Hit for key: user:1
```

## 常见情况

### 情况 1: 用户没有设置头像
**现象：**
- 调试页面显示：`头像: ⚠️ 无`
- 控制台显示：`User 1 loaded: kyeo (no avatar)`

**解决：**
- 在 Memos 管理界面为用户上传头像
- 或继续使用首字母头像（已经自动显示）

### 情况 2: API 调用失败
**现象：**
- 调试页面显示：`❌ API 调用失败`
- 控制台显示错误信息

**解决：**
- 检查 `NEXT_PUBLIC_MEMOS_API_URL` 配置
- 检查 `MEMOS_ACCESS_TOKEN` 是否有效
- 检查 Memos 实例是否可访问

### 情况 3: 头像 URL 存在但不显示
**现象：**
- 调试页面显示：`头像: ✅ 有`
- 但页面上看不到头像

**解决：**
- 检查头像 URL 是否可访问
- 检查网络请求是否被阻止（CORS、防盗链）
- 查看浏览器控制台的 Network 标签

## 缓存说明

### 内存缓存（当前使用）
- ✅ **自动去重**：相同的用户 ID 只请求一次
- ✅ **10分钟过期**：缓存自动刷新
- ✅ **无需配置**：开箱即用
- ✅ **调试友好**：控制台可见缓存命中情况

### Redis 缓存（可选）
- 查看文档：`CACHE_STRATEGY.md`
- 当前阶段不需要
- 未来如需扩展可轻松切换

## 测试 API

### 方式 1: 使用测试端点
```bash
curl http://localhost:3000/api/test-users
```

### 方式 2: 使用调试端点
```bash
curl http://localhost:3000/api/debug
```

### 方式 3: 直接调用 Memos API
```bash
curl "https://memos.kyeo.top/api/v1/memos?pageSize=3" \
  -H "Authorization: Bearer YOUR_TOKEN"

curl "https://memos.kyeo.top/api/v1/users/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 预期结果

### ✅ 正常情况
```
[API] getMemosWithUsers called with pageSize=3
[API] Received 3 memos
[API] Found 1 unique users: [1]
[Cache] Miss for key: user:1, fetching...
[API] Fetching user: 1 from https://memos.kyeo.top/api/v1/users/1
[API] User data received: { id: 1, username: "kyeo", displayName: "kyeo", avatarUrl: "" }
[API] User 1 loaded: kyeo (no avatar)
```

页面显示：
- 首字母头像（如果没有真实头像）
- 用户名
- 说说内容
- 时间戳

### ⚠️ 缓存命中
```
[API] getMemosWithUsers called with pageSize=3
[API] Received 3 memos
[API] Found 1 unique users: [1]
[Cache] Hit for key: user:1
```

页面显示：
- 正常显示（数据来自缓存）

### ❌ API 错误
```
[API] Fetching user: 1 from https://memos.kyeo.top/api/v1/users/1
Error fetching user: Failed to fetch
```

页面显示：
- 首字母头像
- 用户名
- 但没有真实的用户信息

## 需要帮助？

### 查看详细文档
- `AVATAR_DEBUG.md` - 完整的问题排查指南
- `CACHE_STRATEGY.md` - 缓存策略说明

### 检查配置
确认 `.env.local` 中的配置：
```bash
NEXT_PUBLIC_MEMOS_API_URL=https://memos.kyeo.top
MEMOS_ACCESS_TOKEN=your_token_here
```

### 调试步骤
1. 访问 `/debug` 页面
2. 查看控制台日志
3. 检查 Memos API 是否正常
4. 确认用户是否设置了头像

## 总结

- ✅ 已实现智能缓存，不会重复请求
- ✅ 已创建调试工具，方便排查问题
- ✅ 已提供 Redis 集成方案（可选）
- ✅ 即使 API 失败也有降级处理

**建议：** 先访问 `/debug` 页面了解当前状态。
