# CORS 问题修复说明

## 问题描述

在访问相册页面时出现错误：

```
TypeError: Failed to fetch
at Object.getPhotos (lib/api/index.ts:151:30)
```

## 问题原因

**CORS（跨域资源共享）限制**：

1. 相册 API 使用 HTTP 协议：`http://120.48.19.58:3000`
2. 浏览器从 HTTPS 或 localhost:3000 访问 HTTP API
3. 浏览器的同源策略和 CORS 安全机制会阻止此类请求

**CORS 限制场景**：

| 客户端 | API | 结果 |
|---------|-----|------|
| HTTPS | HTTP | ❌ 阻止 |
| localhost:3000 | HTTP | ❌ 阻止 |
| localhost:3000 | HTTPS | ✅ 允许（如果 API 允许） |
| HTTPS | HTTPS | ✅ 允许（如果 API 允许） |

## 解决方案

### 使用 Next.js API 路由代理

**架构**：

```
浏览器 → Next.js API 路由代理 → 外部 API
        (同域)                     (服务器端)
        /api/proxy-gallery    →    http://120.48.19.58:3000/api/photos
```

**优点**：

1. ✅ 完全避免浏览器 CORS 限制
2. ✅ 服务器端请求更可靠
3. ✅ 可以添加缓存、重试等增强功能
4. ✅ 对前端透明，无需修改使用方式
5. ✅ 可以统一处理错误和日志

## 实现细节

### 1. 新增代理路由

**文件**: `app/api/proxy-gallery/route.ts`

```typescript
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '20';

  // 在服务器端发起请求
  const response = await fetch(
    `${galleryApiUrl}/api/photos?page=${page}&limit=${limit}`
  );

  return NextResponse.json(await response.json());
}
```

### 2. 修改 API 客户端

**文件**: `lib/api/index.ts`

```typescript
export const galleryApi = {
  async getPhotos(page = 1, limit = 20) {
    // 使用内部代理路由，而不是直接访问外部 API
    const response = await fetch(
      `/api/proxy-gallery?page=${page}&limit=${limit}`
    );

    return transformGalleryResponse(await response.json(), limit);
  },
};
```

## 验证修复

### 1. 测试代理路由

访问：`http://localhost:3000/api/proxy-gallery?page=1&limit=5`

预期结果：返回照片数据

### 2. 测试相册页面

访问：`http://localhost:3000/gallery`

预期结果：正常显示照片列表

### 3. 测试 API 连接

访问：`http://localhost:3000/api/test-gallery`

预期结果：显示连接成功

## 其他解决方案（备选）

如果不想使用代理，还有以下方案：

### 方案 1: 使用 HTTPS

将相册 API 升级为 HTTPS：

```bash
# 在服务器上配置 SSL 证书
# 使用 Let's Encrypt 免费证书
certbot --nginx
```

### 方案 2: 配置 CORS 头

在相册 API 服务器上添加 CORS 响应头：

```javascript
// Node.js/Express 示例
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});
```

### 方案 3: 使用同域名

将相册 API 部署在 Web 服务器同域名下：

```
https://example.com/api/photos
```

## 推荐方案

**使用 Next.js API 路由代理**，因为：

1. ✅ 无需修改外部 API
2. ✅ 无需额外配置 SSL
3. ✅ 实现简单，代码清晰
4. ✅ 性能影响最小
5. ✅ 易于维护和调试

## 相关资源

- MDN CORS 文档：https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
- Next.js API Routes：https://nextjs.org/docs/api-routes/introduction
- Fetch API：https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
