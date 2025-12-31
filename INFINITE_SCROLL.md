# 无限滚动功能说明

## 功能概述

实现了说说（Memos）页面的无限滚动功能，用户只需滚动到底部即可自动加载更多内容，无需手动点击翻页。

## 主要改进

### 1. 初始加载优化
- **之前**: 首次加载 50 条数据
- **现在**: 首次加载 10 条数据，提升首屏加载速度

### 2. 无限滚动
- 使用 `Intersection Observer API` 实现无限滚动
- 当用户滚动到底部时自动加载下一页数据
- 每次加载 10 条数据

### 3. 分页机制
- 基于 Memos API 的 `pageToken` 实现分页
- 自动追踪 `nextPageToken`，支持多页加载
- 当没有更多数据时显示"没有更多了"提示

### 4. 加载状态
- 显示加载动画和提示
- 防止重复加载（loadingMore 状态）
- 更好的用户体验

## 实现细节

### 状态管理

```typescript
const [memos, setMemos] = useState<Memo[]>([]);           // 所有已加载的 memos
const [users, setUsers] = useState<Map<number, User>>(new Map()); // 用户信息缓存
const [loading, setLoading] = useState(true);                    // 首次加载状态
const [loadingMore, setLoadingMore] = useState(false);            // 加载更多状态
const [pageToken, setPageToken] = useState<string | undefined>(); // 分页令牌
const [hasMore, setHasMore] = useState(true);                  // 是否还有更多数据
```

### Intersection Observer

使用 `Intersection Observer API` 检测滚动到底部：

```typescript
useEffect(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        loadMore(); // 滚动到底部时加载更多
      }
    },
    { threshold: 1.0 }
  );

  const currentTarget = observerTarget.current;
  if (currentTarget) {
    observer.observe(currentTarget);
  }

  return () => {
    if (currentTarget) {
      observer.unobserve(currentTarget);
    }
  };
}, [loadMore]);
```

### 加载更多逻辑

```typescript
const loadMore = useCallback(async () => {
  if (loadingMore || !hasMore) return; // 防止重复加载

  setLoadingMore(true);
  try {
    // 获取下一页数据
    const { memos: memosData, nextPageToken } = await memosApi.getMemos(
      10,
      pageToken,
      undefined,
      undefined,
      'NORMAL',
      'display_time desc'
    );

    // 获取用户信息（批量获取）
    const usersMap = new Map<number, User>();
    await Promise.all(
      Array.from(userIds).map(async (userId) => {
        const user = await memosApi.getUser(userId);
        usersMap.set(userId, user);
      })
    );

    // 追加数据
    setMemos((prev) => [...prev, ...memosWithUsers]);
    setPageToken(nextPageToken);
    setHasMore(!!nextPageToken);
  } catch (error) {
    console.error('Error loading more memos:', error);
  } finally {
    setLoadingMore(false);
  }
}, [loadingMore, hasMore, pageToken]);
```

### 加载指示器

在列表底部添加加载指示器：

```typescript
{hasMore && (
  <div ref={observerTarget} className="text-center py-8">
    {loadingMore ? (
      <div className="flex items-center justify-center gap-2">
        <div className="w-4 h-4 border-2 border-neon-pink border-t-transparent rounded-full animate-spin"></div>
        <span className="text-gray-400">加载更多...</span>
      </div>
    ) : (
      <div className="text-gray-500 text-sm">滚动加载更多</div>
    )}
  </div>
)}

{!hasMore && memos.length > 10 && (
  <div className="text-center py-8 text-gray-500 text-sm">
    没有更多了
  </div>
)}
```

## API 变更

### getMemosWithUsers 返回值更新

```typescript
// 之前
Promise<{ memos: Memo[]; users: Map<number, User> }>

// 现在
Promise<{ memos: Memo[]; users: Map<number, User>; nextPageToken?: string }>
```

增加了 `nextPageToken` 字段，用于支持分页。

## 性能优化

### 1. 首屏加载更快
- 从 50 条减少到 10 条
- 减少首次加载时间
- 提升用户体验

### 2. 按需加载
- 用户滚动到底部时才加载更多数据
- 避免一次性加载所有数据
- 节省带宽和服务器资源

### 3. 智能缓存
- 用户信息通过 `cacheService` 缓存
- 避免重复请求同一个用户
- 提升加载速度

### 4. 批量请求
- 使用 `Promise.all` 并行获取用户信息
- 减少加载时间

## 用户体验

### 加载状态

1. **首次加载**: 显示"加载中..."
2. **加载更多**: 显示旋转动画 + "加载更多..."
3. **滚动提示**: 显示"滚动加载更多"
4. **没有更多**: 显示"没有更多了"

### 交互流程

```
用户打开页面
  ↓
首次加载 10 条数据（显示"加载中..."）
  ↓
数据加载完成，显示列表
  ↓
用户滚动到底部
  ↓
Intersection Observer 检测到触发
  ↓
自动加载下一页 10 条数据（显示"加载更多..."）
  ↓
新数据追加到列表
  ↓
继续滚动，重复上述过程
  ↓
没有更多数据（显示"没有更多了"）
```

## 浏览器兼容性

### Intersection Observer API

支持以下浏览器：
- Chrome 51+
- Firefox 55+
- Safari 12.1+
- Edge 15+
- iOS Safari 12.2+
- Android Chrome 51+

### Polyfill

如果需要支持旧浏览器，可以添加 polyfill：

```bash
npm install intersection-observer
```

```typescript
import 'intersection-observer';
```

## 调试技巧

### 1. 查看控制台日志

```typescript
console.log(`[API] getMemosWithUsers called with pageSize=${pageSize}`);
console.log(`[API] Received ${result.memos.length} memos`);
```

### 2. 检查网络请求

打开浏览器开发者工具（F12）：
- 切换到 Network 标签
- 查看 `/api/v1/memos` 请求
- 确认分页参数（pageSize、pageToken）

### 3. 测试滚动加载

1. 访问 `/memos` 页面
2. 打开浏览器开发者工具（F12）
3. 查看 Network 标签，观察 API 请求
4. 慢慢滚动到底部
5. 应该看到每次滚动到底部时发起新的 API 请求

## 配置选项

### 修改每页加载数量

```typescript
// 在 app/memos/page.tsx 中
const { memos: memosData } = await memosApi.getMemosWithUsers(
  20  // 修改这个值，默认 10
);
```

### 修改初始加载数量

```typescript
// 首次加载
const { memos: memosData } = await memosApi.getMemosWithUsers(5);  // 默认 10

// 加载更多
const result = await memosApi.getMemos(10, pageToken, ...);  // 默认 10
```

### 修改排序方式

```typescript
const result = await memosApi.getMemos(
  pageSize,
  pageToken,
  undefined,
  undefined,
  'NORMAL',
  'display_time desc'  // 按显示时间降序
);
```

支持的排序方式：
- `display_time desc` - 按显示时间降序（默认）
- `display_time asc` - 按显示时间升序
- `created_ts desc` - 按创建时间降序
- `pinned desc, display_time desc` - 先按置顶，再按时间

## 已知限制

### 1. 向前分页
当前只支持向后分页（加载更旧的数据），不支持向前分页（加载更新的数据）。

### 2. 动态更新
如果其他用户发布了新的 memo，当前页面不会自动更新，需要刷新页面。

### 3. 浏览器历史
滚动加载的数据不会反映在浏览器历史中，刷新后会重新加载。

## 未来改进

### 1. 虚拟滚动
如果 memos 数量很多，可以考虑实现虚拟滚动：
- 只渲染可见区域的内容
- 大幅提升性能
- 减少内存占用

### 2. 骨架屏
在加载新数据时显示骨架屏，而不是简单的加载提示：

```typescript
{loadingMore && (
  <div className="space-y-6">
    {[1, 2, 3].map((i) => (
      <div key={i} className="bg-bg-card rounded-lg p-6 animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-gray-700"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-700 rounded mb-2"></div>
            <div className="h-3 bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
)}
```

### 3. 实时更新
使用 WebSocket 或 Server-Sent Events 实现实时更新：
- 新的 memo 自动显示
- 无需刷新页面
- 更好的用户体验

## 相关文档

- `AVATAR_DEBUG.md` - 头像显示问题排查
- `CACHE_STRATEGY.md` - 缓存策略说明
- `MEMOS_API_INTEGRATION.md` - Memos API 集成

## 总结

### 改进对比

| 特性 | 之前 | 现在 |
|------|------|------|
| 初始加载数量 | 50 条 | 10 条 |
| 加载方式 | 一次性加载全部 | 无限滚动 |
| 用户体验 | 需要等待较长 | 快速显示，按需加载 |
| 分页支持 | 不支持 | 完整支持 |
| 加载状态 | 只有首次加载 | 首次 + 加载更多 |
| 性能 | 较差 | 优秀 |

### 技术亮点

- ✅ Intersection Observer API
- ✅ React Hooks（useCallback、useRef、useEffect）
- ✅ 防重复加载
- ✅ 智能缓存
- ✅ 批量请求
- ✅ 优雅的加载状态
- ✅ 响应式设计

无限滚动功能已完成！🎉
