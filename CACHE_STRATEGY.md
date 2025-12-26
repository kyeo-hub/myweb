# 缓存策略说明

## 当前实现

### 1. 内存缓存（已实现）

项目已经实现了一个基于内存的缓存服务 (`lib/cache.ts`)，用于减少 API 请求：

- **缓存位置**：浏览器/服务器内存
- **缓存时间**：
  - 用户信息：10分钟
  - 可根据需要调整 TTL（Time To Live）
- **自动去重**：对于同一用户 ID，只会请求一次 API
- **自动过期**：缓存数据会在 TTL 到期后自动清除

### 2. 工作原理

```typescript
// 获取用户信息（带缓存）
const user = await memosApi.getUser(userId);

// 获取多个 memos 和对应的用户信息（带缓存）
const { memos, users } = await memosApi.getMemosWithUsers(50);
```

- 当第一次请求用户信息时，会调用 Memos API
- 后续请求会直接从内存缓存中获取，不会发起网络请求
- 如果缓存过期或未命中，会自动重新获取

### 3. 优势

✅ **简单高效**：无需额外配置，开箱即用
✅ **自动去重**：相同的用户 ID 不会重复请求
✅ **减少请求**：大幅减少 API 调用次数
✅ **调试友好**：通过控制台日志可以看到缓存命中/未命中情况

### 4. 控制台日志

访问页面时，可以在浏览器控制台看到：

```
[API] getMemosWithUsers called with pageSize=50
[API] Received 3 memos
[API] Found 1 unique users: 1
[Cache] Miss for key: user:1, fetching...
[API] Fetching user: 1 from https://your-memos-instance.com/api/v1/users/1
[API] User data received: {...}
[API] User 1 loaded: username (no avatar)
```

刷新页面后，如果缓存未过期：

```
[API] getMemosWithUsers called with pageSize=50
[API] Received 3 memos
[API] Found 1 unique users: 1
[Cache] Hit for key: user:1
```

## Redis 缓存（可选方案）

如果需要更强大的缓存方案，可以考虑集成 Redis：

### 为什么使用 Redis？

1. **跨会话共享**：多个用户之间可以共享缓存数据
2. **持久化存储**：服务器重启后缓存数据不会丢失
3. **分布式支持**：在多服务器环境下共享缓存
4. **更长的 TTL**：可以设置更长的缓存时间（如几小时或几天）
5. **内存优化**：减少单个服务器的内存占用

### 实现方案

#### 方案 1：使用 Vercel KV（推荐用于 Vercel 部署）

```bash
npm install @vercel/kv
```

创建 `lib/redis.ts`：

```typescript
import { kv } from '@vercel/kv';

export const redisCache = {
  async get<T>(key: string): Promise<T | null> {
    const value = await kv.get<T>(key);
    return value;
  },

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    if (ttl) {
      await kv.set(key, value, { ex: Math.floor(ttl / 1000) });
    } else {
      await kv.set(key, value);
    }
  },

  async delete(key: string): Promise<void> {
    await kv.del(key);
  },
};
```

#### 方案 2：使用 ioredis（通用方案）

```bash
npm install ioredis
```

创建 `lib/redis.ts`：

```typescript
import Redis from 'ioredis';

// 开发环境使用本地 Redis，生产环境使用环境变量
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => {
    if (times > 3) {
      return null;
    }
    return Math.min(times * 200, 1000);
  },
});

export const redisCache = {
  async get<T>(key: string): Promise<T | null> {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  },

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await redis.setex(key, Math.floor(ttl / 1000), serialized);
    } else {
      await redis.set(key, serialized);
    }
  },

  async delete(key: string): Promise<void> {
    await redis.del(key);
  },

  async clear(prefix: string): Promise<void> {
    const keys = await redis.keys(`${prefix}*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  },
};
```

#### 修改 API 以使用 Redis

在 `lib/api/index.ts` 中：

```typescript
import { redisCache } from '@/lib/redis';

export const memosApi = {
  async getUser(user: string | number): Promise<User> {
    const cacheKey = cacheKeys.user(user);

    // 尝试从 Redis 获取
    const cached = await redisCache.get<User>(cacheKey);
    if (cached) {
      console.log(`[Redis] Hit for key: ${cacheKey}`);
      return cached;
    }

    // 从 API 获取
    const data = await fetchUserFromAPI(user);
    
    // 存入 Redis（10分钟）
    await redisCache.set(cacheKey, data, 10 * 60 * 1000);
    return data;
  },
};
```

### 环境变量配置

在 `.env.local` 中：

```bash
# Redis 连接 URL（可选，如果不使用则继续使用内存缓存）
REDIS_URL=redis://localhost:6379
# 或者使用云 Redis 服务：
# REDIS_URL=rediss://username:password@host:port
```

### 使用 Docker 运行 Redis（开发环境）

```bash
# 启动 Redis
docker run -d -p 6379:6379 redis:7-alpine

# 或使用 docker-compose
```

docker-compose.yml：

```yaml
version: '3.8'
services:
  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

## 推荐方案

### 当前阶段（个人站点）
继续使用**内存缓存**，原因：
- 足够应对个人站点的访问量
- 无需额外配置和维护
- 开箱即用，性能良好

### 未来扩展（如有需要）
如果遇到以下情况，再考虑集成 Redis：
1. 访问量大幅增加
2. 需要跨多个实例共享缓存
3. 需要更长的缓存时间
4. 需要缓存更复杂的数据结构

## 性能对比

| 特性 | 内存缓存 | Redis 缓存 |
|------|---------|-----------|
| 设置难度 | ⭐ 非常简单 | ⭐⭐⭐ 需要配置 |
| 读写速度 | ⭐⭐⭐ 极快 | ⭐⭐⭐ 快 |
| 跨会话共享 | ❌ 不支持 | ✅ 支持 |
| 持久化 | ❌ 重启丢失 | ✅ 支持 |
| 内存占用 | ⭐⭐ 较高 | ⭐ 可控 |
| 成本 | 免费 | 可能需要付费 |
| 适合场景 | 个人站点 | 中大型应用 |

## 监控和调试

查看缓存效果：

1. 打开浏览器开发者工具
2. 查看控制台日志
3. 观察缓存命中/未命中情况
4. 查看 Network 面板，确认 API 请求次数

### 预期行为

- **首次访问**：发起 API 请求获取用户信息
- **刷新页面**：如果缓存未过期，使用缓存数据
- **访问其他页面**：返回时仍然使用缓存
- **缓存过期**：自动重新获取数据

## 总结

当前项目已经实现了高效的内存缓存机制，对于个人站点来说完全够用。如果未来需要扩展，可以轻松切换到 Redis 等更强大的缓存方案。
