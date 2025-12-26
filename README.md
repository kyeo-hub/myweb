# 个人主页

一个基于 Next.js 14+ 构建的个人主页，采用反主流冲突配色（霓虹配色）风格。

## 技术栈

- **Next.js 14+** - React 框架，使用 App Router
- **TypeScript** - 类型安全
- **Tailwind CSS v4** - 样式框架
- **MDX** - Markdown 扩展
- **React Query** - 数据获取
- **date-fns** - 日期处理

## 功能模块

### 1. 说说 (Memos)
- 接入 Memos API (https://usememos.com/docs/api) v1
- 展示最新公开的 Memos
- 支持标签和资源（图片）
- 支持分页和过滤
- 支持 Bearer Token 认证（可选）
- 新版 API 已完全重构，遵循官方文档
- 用户头像显示（真实头像或首字母头像）
- 智能缓存机制，避免重复请求

**调试页面**: 访问 `/debug` 查看 Memos API 调用状态和用户信息

### 2. 相册 (Gallery)
- 使用自建 API（通过 Next.js 代理避免 CORS）
- 图片网格展示
- 分页支持
- 图片查看器

**注意**：相册 API 使用 HTTP 协议，可能遇到 CORS 问题。本项目已通过 Next.js API 路由代理解决此问题。

### 3. 博客 (Blog)
- 文章列表
- 单篇文章详情
- 支持 MDX 格式
- 标签分类

### 4. 项目 (Projects)
- 项目展示
- 技术栈标签
- 链接（GitHub, Demo, 文档）
- 状态标签（活跃、维护中、已归档）

## 配色方案

采用霓虹配色，具有高对比度和视觉冲击力：

- **霓虹粉** (#ff00ff)
- **霓虹青** (#00ffff)
- **霓虹紫** (#9900ff)
- **霓虹橙** (#ff6600)
- **霓虹柠** (#ccff00)
- **霓虹黄** (#ffff00)

## 项目结构

```
d:/projects/site/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── posts/         # Blog API
│   │   └── projects/      # Projects API
│   ├── blog/              # Blog 页面
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── memos/             # Memos 页面
│   ├── gallery/           # 相册页面
│   ├── projects/          # 项目页面
│   ├── layout.tsx
│   ├── page.tsx           # 首页
│   └── globals.css        # 全局样式
├── components/            # 组件
│   ├── layout/           # 布局组件
│   ├── blog/
│   ├── memos/
│   ├── gallery/
│   └── projects/
├── content/               # Markdown 内容
│   ├── posts/             # Blog 文章
│   └── projects/          # 项目信息
├── lib/                   # 工具函数
│   ├── types/             # 类型定义
│   ├── utils/             # 工具函数
│   └── api/               # API 客户端
└── public/                # 静态资源
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`，并配置以下变量：

```bash
# Memos API
NEXT_PUBLIC_MEMOS_API_URL=https://your-memos-instance.com

# 相册 API
NEXT_PUBLIC_GALLERY_API_URL=http://120.48.19.58:3000
```

**Memos API 配置提示**：
- 使用官方实例：`https://usememos.com`
- 使用自建实例：`https://memos.example.com`
- 使用本地实例：`http://localhost:9090`
- 注意：不要在 URL 末尾添加 `/api/v1`

### 3. 测试 API 连接

配置完环境变量后，可以测试 API 是否连接正常：

```bash
# 启动开发服务器
npm run dev
```

- Memos API 测试：访问 `http://localhost:3000/api/test-memos`
- 相册 API 测试：访问 `http://localhost:3000/api/test-gallery`

如果返回 `success: true`，说明连接成功！

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
npm run build
npm start
```

## API 集成

### Memos API

Memos 是一个开源的笔记和备忘录工具，提供 RESTful API。

#### API 端点

- **获取 Memos 列表**: `GET /api/v1/memos`
- **获取单个 Memo**: `GET /api/v1/memos/:id`

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| limit | number | 返回数量 |
| offset | number | 偏移量 |
| creatorId | number | 创建者 ID |
| visibility | string | 可见性 (PUBLIC, PROTECTED, PRIVATE) |
| rowStatus | string | 状态 (NORMAL, ARCHIVED) |

#### 响应格式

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

在 `lib/api/index.ts` 中已集成：

```typescript
// 获取公开的 Memos
const memos = await memosApi.getPublicMemos(10);

// 获取指定用户的 Memos
const memos = await memosApi.getMemos(10, 0, creatorId);

// 获取单个 Memo
const memo = await memosApi.getMemoById(1);
```

### 相册 API

相册 API 配置：

```
GET http://120.48.19.58:3000/api/photos?page=1&limit=20
```

返回格式：

```typescript
{
  data: Photo[],
  total: number,
  page: number,
  limit: number,
  totalPages: number
}
```

## 添加内容

### 添加博客文章

编辑 `app/api/posts/route.ts` 和 `app/api/posts/[slug]/route.ts`，添加新的文章数据。

### 添加项目

编辑 `app/api/projects/route.ts`，添加新的项目数据。

## 自定义

### 修改配色

在 `app/globals.css` 中修改 CSS 变量：

```css
:root {
  --neon-pink: #ff00ff;
  --neon-cyan: #00ffff;
  --neon-purple: #9900ff;
  --neon-orange: #ff6600;
  --neon-lime: #ccff00;
}
```

### 修改导航

编辑 `components/layout/Navigation.tsx` 中的 `navItems` 数组。

## 部署

### Vercel

项目已配置好，可以直接推送到 GitHub 并在 Vercel 部署。

### 其他平台

运行 `npm run build` 后，将 `.next` 文件夹部署到任何 Node.js 服务器。

## 许可证

MIT
