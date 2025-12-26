# Creator 字段解析修复说明

## 问题描述

之前的代码在解析 Memos API 返回的 `creator` 字段时有问题：

**问题代码：**
```typescript
creatorId: typeof memo.creator === 'string' ? parseInt(memo.creator) : (memo.creator?.id || 0)
```

**问题：**
- Memos API 返回的 `creator` 字段格式为：`"users/1"`
- `parseInt("users/1")` 会返回 `NaN`
- 导致 `creatorId` 为 `0`，无法正确获取用户信息

## 修复方案

### 修复后的代码

```typescript
function transformMemoResponse(memo: any): Memo {
  // 解析 creator 字段，格式可能是 "users/1" 或 { id: 1 }
  let creatorId = 0;
  let creatorName = 'Unknown';

  if (typeof memo.creator === 'string') {
    // 格式: "users/1" -> 提取数字 1
    const match = memo.creator.match(/users\/(\d+)/);
    if (match) {
      creatorId = parseInt(match[1]);
    } else {
      // 如果格式不是 "users/X"，尝试直接解析为数字
      creatorId = parseInt(memo.creator) || 0;
    }
    creatorName = memo.creator;
  } else if (typeof memo.creator === 'object' && memo.creator !== null) {
    // 格式: { id: 1, username: "xxx", ... }
    creatorId = memo.creator.id || 0;
    creatorName = memo.creator.nickname || memo.creator.username || 'Unknown';
  }

  return {
    // ...
    creatorId,
    creatorName,
    // ...
  };
}
```

### 支持的格式

现在支持两种 creator 字段格式：

1. **字符串格式**：`"users/1"`
   - 使用正则表达式 `/users\/(\d+)/` 匹配
   - 提取用户 ID `1`

2. **对象格式**：`{ id: 1, username: "xxx", ... }`
   - 直接使用 `creator.id`
   - 使用 `creator.username` 或 `creator.nickname` 作为用户名

## 完整的数据流程

### 1. 获取 Memos
```
GET /api/v1/memos?pageSize=3
```

**返回数据示例：**
```json
{
  "memos": [
    {
      "id": 1,
      "content": "这是一条说说",
      "creator": "users/1",  // ← 注意这个格式
      "createTime": "2024-12-26T00:00:00Z",
      "visibility": "PUBLIC",
      "tags": ["技术"],
      "attachments": []
    }
  ]
}
```

### 2. 解析 Memo 数据
```
transformMemoResponse(memo)
  ↓
提取 creator 字段："users/1"
  ↓
使用正则表达式匹配：/users\/(\d+)/
  ↓
提取用户 ID：1
  ↓
设置 creatorId: 1
```

### 3. 获取用户信息
```
收集所有唯一的 creatorId: [1]
  ↓
调用 memosApi.getUser(1)
  ↓
GET /api/v1/users/1
```

**返回用户数据示例：**
```json
{
  "id": 1,
  "username": "kyeo",
  "displayName": "Kyeo",
  "avatarUrl": "https://example.com/avatar.jpg",
  "email": "kyeo@example.com",
  "createTime": "2024-01-01T00:00:00Z"
}
```

### 4. 附加用户信息到 Memo
```typescript
const memosWithUsers = memosData.map((memo) => ({
  ...memo,
  user: usersData.get(memo.creatorId),  // 获取用户信息
}));
```

### 5. 渲染组件
```typescript
{memo.user?.avatarUrl ? (
  <img src={memo.user.avatarUrl} alt={memo.user.displayName} />
) : (
  <div>{memo.user?.displayName?.charAt(0)}</div>
)}
```

## 调试日志

修复后添加了详细的调试日志：

### 首次加载
```
[API] getMemosWithUsers called with pageSize=3
[API] Received 3 memos
[API] Sample memo: { id: 1, creatorId: 1, creatorName: "users/1" }
[API] Found 1 unique users: [1]
[Cache] Miss for key: user:1, fetching...
[API] Fetching user: 1 from https://memos.kyeo.top/api/v1/users/1
[API] User data received: { id: 1, username: "kyeo", displayName: "Kyeo", avatarUrl: "" }
[API] User 1 loaded: Kyeo (no avatar)
```

### 刷新页面（缓存未过期）
```
[API] getMemosWithUsers called with pageSize=3
[API] Received 3 memos
[API] Sample memo: { id: 1, creatorId: 1, creatorName: "users/1" }
[API] Found 1 unique users: [1]
[Cache] Hit for key: user:1
```

## 验证步骤

### 1. 检查控制台日志
打开浏览器开发者工具（F12），查看 Console 标签：

**确认 `creatorId` 正确解析：**
```
[API] Sample memo: { id: 1, creatorId: 1, creatorName: "users/1" }
```

**确认用户 API 被调用：**
```
[API] Fetching user: 1 from https://memos.kyeo.top/api/v1/users/1
```

### 2. 访问调试页面
```
http://localhost:3000/debug
```

查看：
- Memos 列表中每个 memo 的 `creatorId`
- 用户列表中是否正确获取了用户信息

### 3. 检查网络请求
打开浏览器开发者工具（F12），查看 Network 标签：

**应该看到：**
1. `/api/v1/memos` - 获取 memos
2. `/api/v1/users/1` - 获取用户信息（仅首次加载）

**不应该看到：**
- 对同一用户的重复请求（缓存机制）

### 4. 直接测试 API

```bash
# 测试 memos API
curl "https://memos.kyeo.top/api/v1/memos?pageSize=1" \
  -H "Authorization: Bearer YOUR_TOKEN"

# 测试用户 API（注意 creator 字段格式）
curl "https://memos.kyeo.top/api/v1/users/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 常见问题

### Q: creatorId 为什么是 0？

**A:** 可能的原因：
1. `creator` 字段格式不是 `"users/X"`，无法用正则表达式匹配
2. 查看控制台日志确认 `creator` 字段的实际格式

### Q: 用户 API 没有被调用？

**A:** 可能的原因：
1. `creatorId` 解析失败（值为 0）
2. 查看控制台日志中的 `Sample memo` 输出
3. 检查 `creator` 字段的格式

### Q: 用户信息加载了但头像还是不显示？

**A:** 可能的原因：
1. 用户确实没有设置头像（`avatarUrl` 为空）
2. 在 Memos 管理界面中为用户上传头像
3. 或继续使用首字母头像

### Q: 如何确认缓存是否生效？

**A:** 查看控制台日志：
- `[Cache] Miss` - 从 API 获取
- `[Cache] Hit` - 使用缓存

## 测试工具

### 1. 调试页面
```
http://localhost:3000/debug
```

### 2. API 测试端点
```bash
curl http://localhost:3000/api/debug
curl http://localhost:3000/api/test-users
```

### 3. 直接测试 Memos API
```bash
# 获取 memos
curl "https://memos.kyeo.top/api/v1/memos?pageSize=1" \
  -H "Authorization: Bearer YOUR_TOKEN"

# 获取用户
curl "https://memos.kyeo.top/api/v1/users/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 总结

### 修复前
- ❌ `creatorId` 解析失败（`NaN`）
- ❌ 用户 API 调用错误（`/api/v1/users/NaN`）
- ❌ 无法获取用户信息
- ❌ 头像和用户名无法显示

### 修复后
- ✅ 正确解析 `"users/1"` 格式的 `creator` 字段
- ✅ 正确调用 `/api/v1/users/1` 获取用户信息
- ✅ 用户信息正确附加到 memo
- ✅ 头像和用户名正常显示
- ✅ 支持缓存，避免重复请求
- ✅ 详细的调试日志

## 相关文档

- `AVATAR_DEBUG.md` - 头像显示问题排查
- `CACHE_STRATEGY.md` - 缓存策略说明
- `QUICK_START.md` - 快速排查指南
