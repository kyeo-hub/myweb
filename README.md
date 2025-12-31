# 个人主页

一个基于 Next.js 14+ 构建的个人主页，采用反主流冲突配色（霓虹配色）风格。

## 技术栈

- **Next.js 14+** - React 框架，使用 App Router
- **TypeScript** - 类型安全
- **Tailwind CSS v4** - 样式框架
- **react-notion-x** - Notion API 客户端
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
- 无限滚动加载，无需手动翻页
- 首屏只加载 10 条，提升加载速度

**调试页面**: 访问 `/debug` 查看 Memos API 调用状态和用户信息

### 2. 相册 (Gallery)
- 使用自建 API（通过 Next.js 代理避免 CORS）
- 图片网格展示
- 分页支持
- 图片查看器

**注意**：相册 API 使用 HTTP 协议，可能遇到 CORS 问题。本项目已通过 Next.js API 路由代理解决此问题。

### 3. 博客 (Blog)
- **集成 Notion** - 使用 react-notion-x 从 Notion 获取内容
- 文章列表和详情页
- 支持 Markdown 格式（从 Notion 自动转换）
- 标签分类
- 自动发布流程（通过 Notion Published 字段控制）

**详细配置**: 查看 `NOTION_INTEGRATION.md`

### 4. 项目 (Projects)
- **集成 Notion** - 使用 react-notion-x 从 Notion 获取内容
- 项目展示和筛选
- 技术栈标签
- 链接（GitHub, Demo, 文档）
- 状态标签（活跃、维护中、已归档）
- 精选项目（首页展示）

**详细配置**: 查看 `NOTION_INTEGRATION.md`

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
│   ├── api/                 # API Routes
│   │   ├── posts/          # 博客 API (Notion)
│   │   ├── projects/       # 项目 API (Notion)
│   │   ├── debug/          # 调试 API
│   │   └── proxy-gallery/ # 相册 API 代理
│   ├── blog/              # 博客页面
│   │   ├── page.tsx
│   │   └── [slug]/       # 文章详情页
│   ├── memos/             # 说说页面（无限滚动）
│   ├── projects/           # 项目页面
│   ├── gallery/            # 相册页面
│   ├── debug/             # 调试页面
│   ├── layout.tsx          # 根布局
│   └── globals.css         # 全局样式
├── components/            # React 组件
│   └── layout/            # 布局组件
│       ├── Navigation.tsx
│       └── Footer.tsx
├── lib/                  # 工具库
│   ├── api/               # API 客户端
│   ├── notion/             # Notion 客户端和类型
│   ├── cache.ts           # 缓存服务
│   ├── types/            # TypeScript 类型定义
│   └── utils/            # 工具函数
├── public/               # 静态资源
├── content/              # 内容文件（如需要）
├── .env.local           # 环境变量（本地，不提交）
├── .env.example        # 环境变量示例
└── package.json          # 项目依赖
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env.local` 并配置：

```bash
# Memos API 配置
NEXT_PUBLIC_MEMOS_API_URL=https://memos.example.com
MEMOS_ACCESS_TOKEN=your_access_token_here

# Notion API 配置
NOTION_TOKEN=your_notion_integration_token_here
NOTION_BLOG_DATABASE_ID=your_blog_database_id_here
NOTION_PROJECT_DATABASE_ID=your_project_database_id_here

# 相册 API 配置
NEXT_PUBLIC_GALLERY_API_URL=http://120.48.19.58:3000

# 可选：站点配置
NEXT_PUBLIC_SITE_NAME=我的个人网站
NEXT_PUBLIC_SITE_URL=https://yoursite.com
```

### 3. 配置 Notion

详细配置步骤请查看 [NOTION_INTEGRATION.md](./NOTION_INTEGRATION.md)

简要步骤：
1. 创建 Notion Integration
2. 创建博客和项目数据库
3. 配置数据库属性
4. 连接数据库到 Integration
5. 获取数据库 ID 并配置到 `.env.local`

### 4. 运行开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 5. 构建生产版本

```bash
npm run build
npm start
```

## 配色方案

采用霓虹配色，具有高对比度和视觉冲击力：

- **霓虹粉** (#ff00ff)
- **霓虹青** (#00ffff)
- **霓虹紫** (#9900ff)

## 调试工具

### 调试页面

访问 `/debug` 查看详细的诊断信息：
- Memos API 调用状态
- 用户信息加载情况
- 数据格式验证
- 性能指标

### API 测试端点

- `/api/test-memos` - 测试 Memos API
- `/api/test-gallery` - 测试相册 API
- `/api/test-users` - 测试用户 API

## 文档

- [NOTION_INTEGRATION.md](./NOTION_INTEGRATION.md) - Notion 集成详细指南
- [MEMOS_API_INTEGRATION.md](./MEMOS_API_INTEGRATION.md) - Memos API 集成指南
- [AVATAR_DEBUG.md](./AVATAR_DEBUG.md) - 头像显示问题排查
- [CACHE_STRATEGY.md](./CACHE_STRATEGY.md) - 缓存策略说明
- [INFINITE_SCROLL.md](./INFINITE_SCROLL.md) - 无限滚动功能说明
- [SCROLL_LOADING_TEST.md](./SCROLL_LOADING_TEST.md) - 无限滚动测试指南
- [CHANGELOG.md](./CHANGELOG.md) - 更新日志

## 贡献

欢迎贡献代码、报告问题或提出建议！

## 许可证

本项目采用开源许可证，欢迎使用和修改。

---

**使用 Notion + Next.js 构建个人网站！🚀**
