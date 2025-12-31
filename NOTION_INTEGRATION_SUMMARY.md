# Notion 集成总结

## 📋 需求

集成 Notion 作为博客和项目数据的后端，使用 `react-notion-x` 库。

## ✅ 已完成的集成

### 1. 依赖安装

```json
{
  "dependencies": {
    "react-notion-x": "^7.7.3"
  }
}
```

### 2. 类型定义

创建了 `lib/notion/types.ts`：
- **NotionPage** - Notion 页面类型
- **NotionDatabase** - Notion 数据库类型
- **BlogProperties** - 博客文章属性
- **ProjectProperties** - 项目属性
- **Article** - 转换后的文章类型
- **NotionProject** - 转换后的项目类型

### 3. Notion 客户端

创建了 `lib/notion/client.ts`：
- **initNotionClient()** - 初始化 Notion 客户端
- **getNotionClient()** - 获取客户端实例
- **getPageContent()** - 获取页面内容并转换为 Markdown
- **blocksToMarkdown()** - 将 Notion 块转换为 Markdown
- **blockToMarkdown()** - 将单个块转换为 Markdown
- **getArticles()** - 获取文章列表
- **getArticleBySlug()** - 根据 slug 获取文章
- **getProjects()** - 获取项目列表
- **getFeaturedProjects()** - 获取精选项目

### 4. API Routes

#### 博客 API (`/api/posts/route.ts`)
- 从 Notion 获取文章列表
- 转换为 Post 类型
- 包含错误处理

#### 博客详情 API (`/api/posts/[slug]/route.ts`)
- 从 Notion 获取所有文章（用于获取单篇文章）
- 转换为 Post 类型
- 包含错误处理

#### 项目 API (`/api/projects/route.ts`)
- 从 Notion 获取项目列表
- 转换为 Project 类型
- 包含错误处理

### 5. 环境变量配置

更新了 `.env.example`：
```bash
# Notion API 配置
NOTION_TOKEN=your_notion_integration_token_here
NOTION_BLOG_DATABASE_ID=your_blog_database_id_here
NOTION_PROJECT_DATABASE_ID=your_project_database_id_here
```

### 6. 文档

创建了详细的集成文档 `NOTION_INTEGRATION.md`：
- 概述和技术栈
- 详细的配置步骤
- Notion 数据库结构说明
- 数据转换说明
- 使用方法
- 常见问题和解决方案

## 🔄 Markdown 转换

### 支持的块类型

| Notion Block | Markdown | 示例 |
|--------------|----------|------|
| Paragraph | 文本 | `Text` |
| Heading 1 | `# Text` | `# 标题` |
| Heading 2 | `## Text` | `## 副标题` |
| Heading 3 | `### Text` | `### 小标题` |
| Bulleted List | `- Text` | `- 项目` |
| Numbered List | `1. Text` | `1. 项目` |
| To-do | `- [ ] Text` / `- [x] Text` | `- [ ] 任务` |
| Quote | `> Text` | `> 引用` |
| Code Block | `` `Text` `` | `代码` |
| Divider | `---` | `---` |
| Callout | `> Text` | `> 提示` |

## 📊 数据流程

### 博客数据流程

```
Notion 数据库
  ↓
react-notion-x 获取
  ↓
转换 Notion 页面为 Article
  ↓
Next.js API Route
  ↓
前端组件渲染
```

### 项目数据流程

```
Notion 数据库
  ↓
react-notion-x 获取
  ↓
转换 Notion 页面为 Project
  ↓
Next.js API Route
  ↓
前端组件渲染
```

## 🎯 优势

### 1. 内容管理
- ✅ 所见即所得的编辑器
- ✅ 丰富的格式支持
- ✅ 支持图片、代码块、表格等
- ✅ 团队协作功能

### 2. 数据存储
- ✅ Notion 作为单一数据源
- ✅ 无需单独的数据库
- ✅ 自动同步和版本控制
- ✅ 离线编辑

### 3. 开发效率
- ✅ 无需手动编写 Markdown
- ✅ 自动发布流程
- ✅ 减少内容管理成本
- ✅ 统一的内容管理

### 4. 灵活性
- ✅ 可自定义数据库属性
- ✅ 灵活的内容结构
- ✅ 易于扩展和维护

## 📝 Notion 数据库配置

### 博客数据库必需属性

| 属性名 | 类型 | 说明 |
|--------|------|------|
| Title | Title | 文章标题 |
| Slug | Text | URL 友好的标识符 |
| Published | Checkbox | 是否已发布 |
| Date | Date | 发布日期 |
| Excerpt | Text | 文章摘要（可选）|
| Tags | Multi-select | 标签 |
| Status | Select | 状态（草稿、发布、归档）|

### 项目数据库必需属性

| 属性名 | 类型 | 说明 |
|--------|------|------|
| Name | Title | 项目名称 |
| Description | Text | 项目描述 |
| Technologies | Multi-select | 技术栈 |
| Status | Select | 项目状态 |
| Featured | Checkbox | 是否精选 |
| GitHub | URL | GitHub 链接 |
| Demo | URL | Demo 链接 |
| Docs | URL | 文档链接 |

## 🧪 使用指南

### 1. 创建 Notion Integration

1. 访问 https://www.notion.so/my-integrations
2. 点击 "New integration"
3. 配置并复制 Integration Token

### 2. 创建数据库

#### 博客数据库
1. 在 Notion 中创建数据库
2. 添加上述必需的属性
3. 配置 Multi-select 选项（Tags, Technologies）
4. 配置 Select 选项（Status）

#### 项目数据库
1. 在 Notion 中创建数据库
2. 添加上述必需的属性
3. 配置 Multi-select 选项（Technologies）
4. 配置 Select 选项（Status）

### 3. 连接数据库

1. 打开数据库
2. 添加 "My Personal Site" integration
3. 复制数据库 ID

### 4. 配置环境变量

在 `.env.local` 中配置：
```bash
NOTION_TOKEN=your_token
NOTION_BLOG_DATABASE_ID=your_blog_id
NOTION_PROJECT_DATABASE_ID=your_project_id
```

### 5. 开始使用

1. 在 Notion 中创建新条目
2. 设置 Published = true
3. 刷新网站，内容自动更新

## 🚨 注意事项

### 1. Integration Token
- ⚠️ Token 只显示一次，务必保存
- ⚠️ 不要将 Token 提交到 git

### 2. 数据库权限
- ⚠️ 确保 Integration 有读取数据库的权限
- ⚠️ 检查 Integration 连接状态

### 3. 属性名称
- ⚠️ 属性名称必须与代码中一致
- ⚠️ 区分大小写

### 4. 内容格式
- ⚠️ 使用 Notion 编辑器获得最佳体验
- ⚠️ 不支持的块类型会忽略

### 5. 性能考虑
- ⚠️ 大量内容可能影响加载速度
- ⚠️ 考虑使用 ISR 缓存
- ⚠️ 图片建议压缩优化

## 📚 相关文档

- **NOTION_INTEGRATION.md** - 详细的集成指南
  - 配置步骤
  - 数据库结构
  - 使用方法
  - 常见问题

- **NOTION_API_REFERENCE.md** - Notion API 参考
  - react-notion-x 使用方法
  - 类型和接口
  - 最佳实践

## 🔧 配置选项

### 自定义 Markdown 转换

如果需要自定义 Markdown 转换逻辑，修改 `lib/notion/client.ts` 中的：

```typescript
function blockToMarkdown(block: BlockObjectResponse): string {
  // 自定义转换逻辑
  switch (block.type) {
    // ...
  }
}
```

### 自定义数据转换

如果需要自定义数据转换，修改 API Routes 中的转换逻辑：

```typescript
const posts: Post[] = articles.map((article) => ({
  // 自定义字段映射
}));
```

## 📄 代码变更统计

### 新增文件
- `lib/notion/types.ts` - Notion 类型定义
- `lib/notion/client.ts` - Notion 客户端

### 修改文件
- `app/api/posts/route.ts` - 博客 API
- `app/api/posts/[slug]/route.ts` - 博客详情 API
- `app/api/projects/route.ts` - 项目 API
- `.env.example` - 环境变量示例
- `README.md` - 项目说明

### 新增文档
- `NOTION_INTEGRATION.md` - 详细集成指南
- `NOTION_INTEGRATION_SUMMARY.md` - 本文档

### 新增代码行数
- `lib/notion/types.ts` ~100 行
- `lib/notion/client.ts` ~350 行
- API Routes ~100 行修改

## ✅ 代码质量

- ✅ 无 lint 错误
- ✅ TypeScript 类型安全
- ✅ 详细的注释和文档
- ✅ 完善的错误处理
- ✅ 支持多种 Notion 块类型

## 🎉 集成完成

### 完成的功能

- [x] 安装 react-notion-x 依赖
- [x] 创建 Notion 类型定义
- [x] 实现 Notion 客户端
- [x] 实现 Markdown 转换
- [x] 修改博客 API Routes
- [x] 修改项目 API Routes
- [x] 添加环境变量配置
- [x] 创建详细的集成文档
- [x] 更新项目 README
- [x] 无 lint 错误

### 下一步

1. **配置 Notion**
   - 创建 Integration
   - 创建数据库
   - 配置环境变量

2. **测试数据获取**
   - 访问博客和项目页面
   - 验证数据正确显示
   - 检查控制台日志

3. **添加内容**
   - 在 Notion 中创建文章和项目
   - 设置 Published = true
   - 查看网站自动更新

4. **优化性能**
   - 添加 ISR 缓存
   - 优化图片加载
   - 实现懒加载

## 📞 资源链接

- [react-notion-x GitHub](https://github.com/NotionX/react-notion-x)
- [Notion 官方文档](https://developers.notion.com/)
- [Notion API 参考](https://developers.notion.com/reference/intro)

## 🚀 立即开始

### 1. 配置 Notion

```bash
# 访问 https://www.notion.so/my-integrations
# 创建 Integration 并复制 Token
# 创建博客和项目数据库
# 配置 .env.local
```

### 2. 添加内容

在 Notion 中：
1. 打开博客数据库
2. 点击 "New" 创建文章
3. 填写标题、内容、标签等
4. 勾选 "Published"
5. 保存

### 3. 查看网站

访问 http://localhost:3000 查看：
- `/blog` - 博客列表
- `/blog/my-first-post` - 文章详情
- `/projects` - 项目列表

---

**Notion 集成已完成！** 🎉

现在你可以在 Notion 中管理所有博客和项目内容，网站会自动同步显示！
