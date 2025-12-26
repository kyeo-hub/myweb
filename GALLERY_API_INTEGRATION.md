# 相册 API 集成说明

本文档详细说明如何集成自建的相册 API 到个人网站中。

## 重要说明

**CORS 问题解决方案**：

由于相册 API 使用 HTTP 协议，从浏览器直接访问可能会遇到 CORS（跨域资源共享）问题。为了解决这个问题，本项目使用了 **Next.js API 路由代理**：

- 浏览端请求：`/api/proxy-gallery` → Next.js 服务器
- Next.js 服务器：请求外部 API `http://120.48.19.58:3000/api/photos`

这样可以避免浏览器端的 CORS 限制。

## API 端点

### 获取照片列表

外部 API：
```
GET http://120.48.19.58:3000/api/photos
```

代理路由（推荐使用）：
```
GET /api/proxy-gallery?page=1&limit=20
```

## 查询参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| limit | number | 否 | 每页数量，默认 20 |

## 响应格式

### 成功响应

```json
{
  "photos": [
    {
      "id": "291220904755-0",
      "url": "https://gallerystatic.vivo.com.cn/...",
      "title": "照片 291220904755-0",
      "description": null,
      "createdAt": "2025-12-25 05:18:08",
      "width": null,
      "height": null
    }
  ],
  "total": 162,
  "page": 1,
  "hasMore": true
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| photos | array | 照片列表 |
| photos[].id | string | 照片 ID |
| photos[].url | string | 照片 URL |
| photos[].title | string | 照片标题 |
| photos[].description | string | 照片描述（可选） |
| photos[].createdAt | string | 创建时间（格式：YYYY-MM-DD HH:mm:ss） |
| photos[].width | number | 照片宽度（可选） |
| photos[].height | number | 照片高度（可选） |
| total | number | 照片总数 |
| page | number | 当前页码 |
| hasMore | boolean | 是否有更多照片 |

## 本项目集成

### 配置环境变量

在 `.env.local` 文件中配置：

```bash
# 相册 API
NEXT_PUBLIC_GALLERY_API_URL=http://120.48.19.58:3000
```

### API 客户端使用

在 `lib/api/index.ts` 中已提供完整的 API 客户端：

```typescript
import { galleryApi } from '@/lib/api';

// 获取照片列表
const response = await galleryApi.getPhotos(1, 20);
console.log(response.data);     // 照片列表
console.log(response.total);    // 总数 162
console.log(response.page);     // 当前页码 1
console.log(response.hasMore);  // 是否有更多
```

### 类型定义

```typescript
interface Photo {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
  createdAt: string;
  tags?: string[];
  width?: number | null;
  height?: number | null;
}

interface PaginatedResponse<Photo> {
  data: Photo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore?: boolean;
}
```

## 使用示例

### 在页面中使用

```typescript
'use client';

import { useEffect, useState } from 'react';
import { galleryApi } from '@/lib/api';
import { type Photo } from '@/lib/types';

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    async function loadPhotos() {
      try {
        setLoading(true);
        const response = await galleryApi.getPhotos(page, 20);
        setPhotos(response.data);
        setHasMore(response.hasMore || false);
        setTotal(response.total);
      } catch (error) {
        console.error('Error loading photos:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPhotos();
  }, [page]);

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {photos.map((photo) => (
          <img key={photo.id} src={photo.url} alt={photo.title} />
        ))}
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          上一页
        </button>
        <span>第 {page} 页（共 {total} 张照片）</span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={!hasMore}
        >
          下一页
        </button>
      </div>
    </div>
  );
}
```

## 数据转换

相册 API 返回的数据需要转换为本项目使用的格式：

### 转换逻辑

```typescript
function transformGalleryResponse(result: any, limit: number): PaginatedResponse<Photo> {
  const photos = result.photos || [];
  const total = result.total || 0;
  const page = result.page || 1;
  const hasMore = result.hasMore || false;

  // 计算总页数
  const totalPages = Math.ceil(total / limit);

  return {
    data: photos.map((photo: any) => ({
      id: photo.id,
      title: photo.title || '未命名照片',
      url: photo.url,
      thumbnail: photo.thumbnail || photo.url, // 如果没有缩略图，使用原图
      description: photo.description,
      createdAt: photo.createdAt || new Date().toISOString(),
      tags: photo.tags || [],
      width: photo.width,
      height: photo.height,
    })),
    total,
    page,
    limit,
    totalPages,
    hasMore,
  };
}
```

## 错误处理

当 API 调用失败时，会返回模拟数据，确保开发体验。在生产环境中，你可能需要：

1. 添加重试逻辑
2. 显示错误提示
3. 添加加载状态
4. 实现离线缓存

## 最佳实践

1. **图片加载**：使用懒加载或渐进式图片加载
2. **分页策略**：根据网络状况调整每页显示数量
3. **缓存策略**：使用 Next.js 的缓存功能减少 API 调用
4. **图片优化**：考虑使用 Next.js Image 组件优化加载

## 测试 API 连接

在项目运行后，访问 `/api/test-gallery` 端点测试连接：

```bash
npm run dev
```

访问：`http://localhost:3000/api/test-gallery`

### 响应示例

```json
{
  "success": true,
  "message": "相册 API 连接成功",
  "apiUrl": "http://120.48.19.58:3000",
  "endpoint": "http://120.48.19.58:3000/api/photos",
  "data": {
    "photos": [...],
    "total": 162,
    "page": 1,
    "hasMore": true
  },
  "tips": {
    "totalPhotos": 162,
    "currentPage": 1,
    "hasMore": true,
    "samplePhoto": {...}
  }
}
```

## 常见问题

### Q: 图片加载慢怎么办？

A: 可以：
1. 使用图片 CDN 加速
2. 实现图片懒加载
3. 使用 WebP 格式
4. 添加加载占位符

### Q: 如何处理没有缩略图的情况？

A: 在转换函数中，如果没有缩略图，使用原图：

```typescript
thumbnail: photo.thumbnail || photo.url
```

### Q: createdAt 时间格式如何处理？

A: API 返回的是字符串格式 "2025-12-25 05:18:08"，可以直接显示或使用 date-fns 格式化：

```typescript
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

format(new Date(photo.createdAt), 'yyyy年MM月dd日', { locale: zhCN });
```

### Q: 为什么照片是方形的？

A: 在 CSS 中使用了 `aspect-square` 类，你可以根据实际照片比例调整：

```typescript
// 使用照片原始比例
className={`aspect-[${photo.width}/${photo.height}]`}

// 或者固定高度
className="h-64 w-auto"
```

## 相关链接

- Next.js Image 文档：https://nextjs.org/docs/api-reference/next/image
- Tailwind CSS Aspect Ratio：https://tailwindcss.com/docs/aspect-ratio
