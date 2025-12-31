# Notion 集成指南

## 概述

本项目已集成 `react-notion-x` 库，将 Notion 用作博客和项目数据的后端。

## 技术栈

- **react-notion-x** - Notion API 客户端
- **TypeScript** - 类型安全
- **Next.js API Routes** - 服务端代理

## 优势

### 1. 内容管理
- ✅ 在 Notion 中直接管理内容
- ✅ 所见即所得的编辑器
- ✅ 丰富的格式支持（图片、表格、代码等）
- ✅ 支持标签和分类

### 2. 数据存储
- ✅ 自动同步到 Notion
- ✅ 无需单独的数据库
- ✅ Notion 提供版本控制
- ✅ 团队协作功能

### 3. 开发效率
- ✅ 无需手动编写 Markdown
- ✅ 可视化内容编辑
- ✅ 自动发布流程
- ✅ 减少开发工作量

## 配置步骤

### 步骤 1: 创建 Notion Integration

1. 访问 https://www.notion.so/my-integrations
2. 点击 "New integration"
3. 填写基本信息：
   - Name: "My Personal Site"
   - Associated workspace: 选择你的工作区
   - Type: "Internal"
   - Capabilities: 勾选 "Read content"
4. 点击 "Submit"
5. **复制 Internal Integration Token**（只显示一次，务必保存）

### 步骤 2: 创建数据库

#### 博客数据库

1. 在 Notion 中创建新的数据库
2. 配置以下属性：

| 属性名称 | 类型 | 说明 |
|----------|------|------|
| Title | Title | 文章标题 |
| Slug | Text | URL 友好的标识符 |
| Published | Checkbox | 是否已发布 |
| Date | Date | 发布日期 |
| Excerpt | Text | 文章摘要 |
| Tags | Multi-select | 标签（选项：Next.js, React, TypeScript, 设计, 生活等） |
| Status | Select | 状态（选项：草稿, 发布, 归档） |

#### 项目数据库

1. 在 Notion 中创建新的数据库
2. 配置以下属性：

| 属性名称 | 类型 | 说明 |
|----------|------|------|
| Name | Title | 项目名称 |
| Description | Text | 项目描述 |
| Technologies | Multi-select | 技术栈（选项：Next.js, React, TypeScript, Tailwind CSS, Go, Python, MySQL, MongoDB 等） |
| Status | Select | 项目状态（选项：活跃, 维护中, 已归档） |
| Featured | Checkbox | 是否精选 |
| GitHub | URL | GitHub 链接 |
| Demo | URL | Demo 链接 |
| Docs | URL | 文档链接 |

### 步骤 3: 连接数据库到 Integration

1. 打开博客数据库
2. 点击右上角的 "..."
3. 选择 "Add connections"
4. 选择刚才创建的 "My Personal Site" integration
5. 对项目数据库重复此步骤

### 步骤 4: 获取数据库 ID

1. 打开数据库
2. 查看浏览器地址栏
3. 复制最后一个 / 前面的 32 位字符串
   - 格式：`https://www.notion.so/workspace/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx?v=...`
   - 数据库 ID：`xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### 步骤 5: 配置环境变量

在项目根目录创建或编辑 `.env.local` 文件：

```bash
# Notion API 配置
NOTION_TOKEN=your_notion_integration_token_here
NOTION_BLOG_DATABASE_ID=your_blog_database_id_here
NOTION_PROJECT_DATABASE_ID=your_project_database_id_here
```

**注意**：不要将 `.env.local` 提交到 git！

## 使用方法

### 添加博客文章

1. 在 Notion 中打开博客数据库
2. 点击 "New" 创建新条目
3. 填写文章信息：
   - Title: 文章标题
   - Slug: URL 友好的标识符（如 `my-first-post`）
   - Published: 勾选（发布）/ 不勾选（草稿）
   - Date: 选择发布日期
   - Excerpt: 文章摘要（可选）
   - Tags: 选择标签
   - Status: 选择状态
4. 点击数据库页面添加内容：
   - 使用 Notion 编辑器编写内容
   - 支持标题、段落、列表、代码块、图片等
5. 保存后，文章会自动出现在网站

### 添加项目

1. 在 Notion 中打开项目数据库
2. 点击 "New" 创建新条目
3. 填写项目信息：
   - Name: 项目名称
   - Description: 项目描述
   - Technologies: 选择技术栈
   - Status: 选择项目状态
   - Featured: 勾选（显示在首页）/ 不勾选
   - GitHub: GitHub 链接
   - Demo: Demo 链接
   - Docs: 文档链接
4. 保存后，项目会自动出现在网站

## 数据结构

### Notion → Post 转换

```typescript
Notion Page {
  id: string;
  properties: {
    title: { title: [{ plain_text: string }] };
    slug: { rich_text: { plain_text: string } };
    published: { checkbox: boolean };
    date: { date: { start: string } };
    excerpt: { rich_text: { plain_text: string } };
    tags: { multi_select: Array<{ name: string }> };
  };
}

↓ 转换为

Post {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;  // 从页面块转换而来
  tags: string[];
  author: string;  // 固定为 "我"
  coverImage?: string;
}
```

### Notion → Project 转换

```typescript
Notion Page {
  id: string;
  properties: {
    name: { title: [{ plain_text: string }] };
    description: { rich_text: { plain_text: string } };
    technologies: { multi_select: Array<{ name: string }> };
    status: { select: { name: string } };
    featured: { checkbox: boolean };
    github: { url: string };
    demo: { url: string };
    docs: { url: string };
  };
}

↓ 转换为

Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  links: {
    github?: string;
    demo?: string;
    docs?: string;
  };
  status: 'active' | 'maintenance' | 'archived';
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}
```

## Markdown 转换

Notion 内容会自动转换为 Markdown：

| Notion Block | Markdown |
|--------------|----------|
| Heading 1 | `# Text` |
| Heading 2 | `## Text` |
| Heading 3 | `### Text` |
| Paragraph | `Text` |
| Bulleted List | `- Text` |
| Numbered List | `1. Text` |
| To-do | `- [ ] Text` / `- [x] Text` |
| Quote | `> Text` |
| Code Block | `` `Text` `` |
| Divider | `---` |
| Callout | `> Text` |

## 缓存和性能

### Next.js 缓存

Next.js API Routes 默认缓存策略：
- 默认使用 ISR（增量静态重新生成）
- 可以通过设置 Cache-Control 头部自定义
- 适合内容更新不频繁的场景

### 优化建议

1. **图片优化**
   - 使用 Notion 的图片上传功能
   - 图片会自动优化
   - 使用 WebP 格式

2. **内容结构**
   - 使用清晰的标题层次
   - 合理使用列表和引用
   - 避免过长的段落

3. **发布工作流**
   - 使用 Status 字段管理草稿和发布
   - 使用 Published 字段控制可见性
   - 定期归档旧内容

## 常见问题

### Q: 文章不显示？

**A:** 可能的原因：
1. `Published` 字段未勾选
2. `NOTION_BLOG_DATABASE_ID` 配置错误
3. Integration 没有连接到数据库

**解决：**
- 检查 Notion 数据库配置
- 确认 Integration 已连接
- 查看浏览器控制台日志

### Q: 内容格式不对？

**A:** 可能的原因：
1. Notion 块类型不支持
2. 转换逻辑有错误

**解决：**
- 使用支持的块类型
- 查看 Markdown 转换表

### Q: 图片不显示？

**A:** 可能的原因：
1. 图片未上传到 Notion
2. 图片没有权限

**解决：**
- 将图片上传到 Notion
- 确认图片权限设置

### Q: 如何查看 API 请求？

**A:** 查看浏览器开发者工具：
1. 打开开发者工具（F12）
2. 切换到 Network 标签
3. 查找 `/api/posts` 和 `/api/projects` 请求
4. 查看请求参数和响应

## 测试

### 1. 测试博客 API

```bash
curl http://localhost:3000/api/posts
```

**预期返回：**
```json
[
  {
    "id": "xxx",
    "slug": "my-first-post",
    "title": "我的第一篇文章",
    "date": "2024-12-26",
    "excerpt": "文章摘要...",
    "content": "Markdown 内容...",
    "tags": ["Next.js", "Notion"],
    "author": "我"
  }
]
```

### 2. 测试项目 API

```bash
curl http://localhost:3000/api/projects
```

**预期返回：**
```json
[
  {
    "id": "xxx",
    "name": "我的项目",
    "description": "项目描述...",
    "technologies": ["Next.js", "TypeScript"],
    "status": "active",
    "featured": true,
    "links": {
      "github": "https://github.com/xxx",
      "demo": "https://demo.example.com"
    }
  }
]
```

### 3. 测试前端页面

访问：
- `/blog` - 查看博客列表
- `/blog/my-first-post` - 查看单篇文章
- `/projects` - 查看项目列表

## 相关资源

- [Notion 官方文档](https://developers.notion.com/)
- [react-notion-x GitHub](https://github.com/NotionX/react-notion-x)
- [Notion API 参考](https://developers.notion.com/reference/intro)

## 总结

### 优势总结

- ✅ 无需单独的内容管理系统
- ✅ 所见即所得的编辑体验
- ✅ 强大的格式支持
- ✅ 自动同步和版本控制
- ✅ 团队协作功能
- ✅ 减少开发工作量

### 工作流程

```
1. 在 Notion 中创建/编辑内容
   ↓
2. 保存到数据库
   ↓
3. 前端自动获取（通过 API Routes）
   ↓
4. 内容显示在网站上
```

### 注意事项

- ⚠️ Integration Token 只显示一次，务必保存
- ⚠️ 数据库 ID 必须正确配置
- ⚠️ 确保 Integration 有读取权限
- ⚠️ Published 字段控制内容可见性
- ⚠️ 使用 Notion 编辑器获得最佳体验

Notion 集成已完成！🎉
