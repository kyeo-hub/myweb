# 更新日志

## [2024-12-25] - Memos API 更新

### API 升级

#### 完全重构 Memos API 集成
- 更新为 Memos 官方 API v1 标准
- 参数变更：`limit/offset` → `pageSize/pageToken`
- 响应字段：`data/pagination` → `memos/nextPageToken`
- 时间字段：`createdTs/updatedTs` → `createTime/updateTime/displayTime`
- 附件字段：`resources` → `attachments`
- 状态字段：`rowStatus` → `state`

#### 新增认证支持
- 支持 Bearer Token 认证
- 通过环境变量 `MEMOS_ACCESS_TOKEN` 配置
- 自动添加 Authorization 头

#### 新增 API 方法
- `getPinnedMemos()` - 获取置顶的公开 Memos
- `getPublicMemos()` - 获取公开的 Memos（已排序）
- 优化排序：默认按 `display_time desc` 排序
- 支持分页令牌 `pageToken`

#### 类型系统更新
- 新增 `MemoResource` 和 `MemoBlob` 接口
- 新增 `MemosAPIResponse` 原始响应类型
- 新增 `MemosQueryParams` 查询参数类型
- 枚举值映射函数

### 技术细节

#### API 参数映射

```typescript
// 旧版本
getMemos(limit, offset, creatorId, visibility, rowStatus)

// 新版本
getMemos(pageSize, pageToken, undefined, state, orderBy)
```

#### 响应转换

```typescript
// 旧 API 响应
{ data: [...], pagination: { total, page, limit } }

// 新 API 响应
{ memos: [...], nextPageToken: "..." }
```

#### 字段映射

```typescript
// 时间字段
createTime  → createdTs (Unix 时间戳秒)
updateTime   → updatedTs (Unix 时间戳秒)
displayTime → 显示时间（额外）

// 可见性
VISIBILITY_UNSPECIFIED → PUBLIC (默认映射)
PUBLIC → PUBLIC
PROTECTED → PROTECTED
PRIVATE → PRIVATE

// 状态
STATE_UNSPECIFIED → NORMAL (默认映射)
NORMAL → NORMAL
ARCHIVED → ARCHIVED

// 附件
attachments → resources
```

### 文档更新

- **MEMOS_API_INTEGRATION.md** - 完全重写，包含新 API 文档
- **.env.example** - 添加 `MEMOS_ACCESS_TOKEN` 配置说明
- **CHANGELOG.md** - 记录所有 API 变更

## [2024-12-25] - 相册翻页功能增强

### 新增功能

#### 图片查看器翻页
- 添加左右箭头按钮 - 点击可切换上一张/下一张照片
- 添加键盘支持 - 左右方向键翻页，ESC 键关闭
- 显示照片计数 - 当前照片/当前页总数
- 跨页翻页支持 - 从第一张翻到上一页最后一张，从最后一张翻到下一页第一张
- 按钮禁用状态 - 第一张/最后一张时禁用相应按钮

#### 交互优化
- 按钮悬停效果 - 缩放和颜色变化
- 键盘快捷键 - 提升操作效率
- 点击事件处理 - 避免误触发关闭
- 边界状态提示 - 已是第一张/最后张时给出反馈

### 技术细节

#### 键盘事件监听

```typescript
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (!selectedPhoto) return;

    if (e.key === 'ArrowLeft') {
      navigatePhoto(-1);
    } else if (e.key === 'ArrowRight') {
      navigatePhoto(1);
    } else if (e.key === 'Escape') {
      setSelectedPhoto(null);
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [selectedPhoto, photos, page, hasMore]);
```

#### 跨页翻页逻辑

使用 `useRef` 存储待选中的照片索引：

```typescript
const pendingPhotoIndexRef = useRef<number | null>(null);

// 跨页时设置待选中索引
if (newIndex < 0) {
  pendingPhotoIndexRef.current = photos.length - 1; // 上一页最后一张
  setPage((p) => p - 1);
} else if (newIndex >= photos.length) {
  pendingPhotoIndexRef.current = 0; // 下一页第一张
  setPage((p) => p + 1);
}
```

#### UI 组件

左右箭头按钮：
```typescript
<button
  onClick={(e) => {
    e.stopPropagation();
    navigatePhoto(-1);
  }}
  disabled={page === 1 && currentIndex === 0}
  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12
    bg-black/50 hover:bg-neon-pink/80 text-white text-3xl
    rounded-full flex items-center justify-center transition-all
    disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110"
>
  ‹
</button>
```

### 用户体验

✅ 多种操作方式：鼠标点击、键盘快捷键  
✅ 清晰的视觉反馈：禁用状态、悬停效果  
✅ 照片计数显示：当前位置/总数  
✅ 跨页翻页：自动加载并跳转  
✅ 无缝体验：加载中保持选中状态  

## [2024-12-25] - 相册 CORS 修复

### Bug 修复

#### CORS 问题解决
- 新增 Next.js API 路由代理 `/api/proxy-gallery`
- 浏览器端不再直接访问外部 HTTP API
- 服务器端发起请求，避免浏览器 CORS 限制
- 修复 "Failed to fetch" 错误

#### 错误处理改进
- 优化 `/api/test-gallery` 错误提示
- 添加详细的错误诊断信息
- 提供排查建议和提示

### 技术说明

**问题原因**：
- 相册 API 使用 HTTP 协议
- 浏览器从 HTTPS 或本地开发环境访问 HTTP API 时会被 CORS 策略阻止
- 错误信息：`TypeError: Failed to fetch`

**解决方案**：
使用 Next.js API 路由作为代理：
```
浏览器 → /api/proxy-gallery → Next.js 服务器 → http://120.48.19.58:3000/api/photos
```

**优点**：
- 完全避免浏览器 CORS 限制
- 服务器端请求更可靠
- 可以添加额外的错误处理和日志
- 对客户端透明，无需修改前端代码

## [2024-12-25] - 相册 API 集成更新

### 新增功能

#### 相册 API 客户端适配
- 适配相册 API 实际返回格式：`photos` 而非 `data`
- 支持分页字段 `hasMore`
- 添加数据转换函数 `transformGalleryResponse()`
- 计算总页数 `totalPages`
- 支持可选字段：`width`、`height`

#### 相册页面改进
- 更新分页逻辑：使用 `hasMore` 而非 `totalPages`
- 显示照片总数
- 支持动态分页（根据是否有更多数据）

#### API 测试工具
- 新增 `/api/test-gallery` 端点 - 测试相册 API 连接状态
- 提供详细的连接诊断信息

#### 文档
- 创建 `GALLERY_API_INTEGRATION.md` - 详细的相册 API 集成说明
- 更新 README.md - 添加相册 API 测试说明
- 包含使用示例和最佳实践

### 技术细节

#### 相册 API 响应格式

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

#### 数据转换逻辑

```typescript
function transformGalleryResponse(result: any, limit: number): PaginatedResponse<Photo> {
  const photos = result.photos || [];
  const total = result.total || 0;
  const page = result.page || 1;
  const hasMore = result.hasMore || false;

  const totalPages = Math.ceil(total / limit);

  return {
    data: photos.map((photo) => ({
      id: photo.id,
      title: photo.title || '未命名照片',
      url: photo.url,
      thumbnail: photo.thumbnail || photo.url,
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

### Bug 修复

- 修复分页逻辑 - 使用 `hasMore` 判断是否还有更多照片
- 修复数据映射 - 正确处理相册 API 返回的 `photos` 字段

## [2024-12-25] - Memos API 集成更新

### 新增功能

#### Memos API 客户端增强
- 更新 API 端点格式：使用标准的 `/api/v1/memos` 路径
- 支持更多查询参数：
  - `limit` - 返回数量
  - `offset` - 偏移量
  - `creatorId` - 创建者 ID
  - `visibility` - 可见性 (PUBLIC, PROTECTED, PRIVATE)
  - `rowStatus` - 状态 (NORMAL, ARCHIVED)
- 新增 `getPublicMemos()` 方法 - 快速获取公开的 Memos
- 新增 `getMemosByIds()` 方法 - 根据 ID 列表获取 Memos

#### Memos 响应转换
- 添加 `transformMemoResponse()` 函数 - 转换单个 Memo 响应
- 添加 `transformMemosResponse()` 函数 - 转换 Memos 列表响应
- 自动处理 Memos API 的嵌套数据结构
- 兼容不同的字段命名方式

#### 文档
- 创建 `MEMOS_API_INTEGRATION.md` - 详细的 API 集成说明
- 更新 `README.md` - 添加 API 测试说明和详细配置指南
- 更新 `.env.example` - 添加更清晰的配置说明

#### API 测试工具
- 新增 `/api/test-memos` 端点 - 测试 Memos API 连接状态
- 提供详细的连接诊断信息
- 检查配置是否正确

### 改进

- 优化类型定义 - 添加 `pinned` 和 `rowStatus` 字段
- 改进错误处理 - 更友好的错误提示
- 优化环境变量配置 - 更清晰的配置示例

### Bug 修复

- 修复 Tailwind CSS 警告 - 将 `bg-gradient-to-t` 改为 `bg-linear-to-t`

### 技术细节

#### Memos API 响应格式

Memos API 返回的数据结构：

```json
{
  "data": [
    {
      "id": 1,
      "content": "Memo 内容",
      "createdTs": 1700000000,
      "updatedTs": 1700000000,
      "creatorId": 1,
      "visibility": "PUBLIC",
      "rowStatus": "NORMAL",
      "pinned": false,
      "tags": [
        { "id": 1, "name": "技术" }
      ],
      "resources": [
        {
          "id": 1,
          "createdTs": 1700000000,
          "filename": "image.jpg",
          "blob": {
            "id": 1,
            "createdTs": 1700000000,
            "type": "image/jpeg",
            "size": 123456,
            "externalLink": "https://example.com/image.jpg"
          }
        }
      ],
      "creator": {
        "id": 1,
        "nickname": "用户名",
        "username": "username"
      }
    }
  ],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "total": 100
  }
}
```

#### 使用示例

```typescript
import { memosApi } from '@/lib/api';

// 获取公开的 Memos
const memos = await memosApi.getPublicMemos(10);

// 获取指定用户的 Memos
const memos = await memosApi.getMemos(10, 0, creatorId);

// 获取单个 Memo
const memo = await memosApi.getMemoById(1);
```

## [2024-12-25] - 项目初始化

### 初始功能

- 首页 - 展示最新说说和精选项目
- 说说页面 - 集成 Memos API
- 相册页面 - 使用自建 API
- 博客页面 - 支持 MDX 格式
- 项目页面 - 展示个人项目
- 响应式导航和页脚

### 技术栈

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS v4
- MDX
- date-fns

### 配色方案

采用霓虹冲突配色：
- 霓虹粉 (#ff00ff)
- 霓虹青 (#00ffff)
- 霓虹紫 (#9900ff)
- 霓虹橙 (#ff6600)
- 霓虹柠 (#ccff00)
