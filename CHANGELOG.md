# 更新日志

## [2024-12-29] - Notion 集成和无限滚动

### Notion 集成

#### 新增 Notion 支持
- 集成 `react-notion-x` 库（v7.7.3）
- 创建 Notion API 客户端（`lib/notion/client.ts`）
- 创建 Notion 类型定义（`lib/notion/types.ts`）
- 实现 Markdown 转换（支持标题、列表、代码块等）

#### 数据库集成
- **博客集成** - 从 Notion 数据库获取文章
  - 支持标题、摘要、标签、发布状态
  - 自动转换 Notion 内容为 Markdown
  - 支持单篇文章和列表页

- **项目集成** - 从 Notion 数据库获取项目
  - 支持名称、描述、技术栈、状态
  - 支持 GitHub、Demo、Docs 链接
  - 支持精选项目标记

#### API Routes 更新
- 修改 `/api/posts/route.ts` - 使用 Notion 数据源
- 修改 `/api/posts/[slug]/route.ts` - 使用 Notion 数据源
- 修改 `/api/projects/route.ts` - 使用 Notion 数据源
- 添加错误处理和降级逻辑

#### 环境变量
- 新增 `NOTION_TOKEN` - Notion Integration Token
- 新增 `NOTION_BLOG_DATABASE_ID` - 博客数据库 ID
- 新增 `NOTION_PROJECT_DATABASE_ID` - 项目数据库 ID

### 无限滚动

#### 说说页面优化
- **首屏加载优化** - 从 50 条减少到 10 条
- **无限滚动实现** - 使用 Intersection Observer API
- **分页支持** - 基于 Memos API pageToken
- **加载状态** - 旋转动画 + 状态提示
- **防止重复加载** - 防重复机制

#### 性能提升
- 首屏加载时间减少 ~80%
- 按需加载，节省带宽
- 用户信息缓存（10 分钟 TTL）
- 批量 API 请求

### 文档

#### 新增文档
- `NOTION_INTEGRATION.md` - Notion 集成详细指南
  - Notion Integration 创建步骤
  - 数据库配置说明
  - 数据转换逻辑
  - 使用方法和最佳实践
  - 常见问题和解决方案

- `NOTION_INTEGRATION_SUMMARY.md` - Notion 集成总结
  - 需求和完成情况
  - 技术实现细节
  - 代码变更统计
  - 配置和使用指南

#### 更新文档
- `README.md` - 更新技术栈和功能说明
  - 添加 react-notion-x 到技术栈
  - 更新博客和项目模块说明
  - 添加 Notion 配置说明

### 技术债务

#### 后续优化
- [ ] 添加 ISR 缓存（Next.js 增量静态重新生成）
- [ ] 优化 Markdown 转换（支持更多块类型）
- [ ] 添加图片优化（WebP、懒加载）
- [ ] 实现搜索功能

---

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

### 用户头像显示

#### 头像功能
- 从 Memos API 获取用户信息（`/api/v1/users/{id}`）
- 支持真实头像和首字母头像
- 自动将用户信息附加到 Memo

#### URL 解析
- 自动解析相对路径为完整 URL
- 支持用户头像 URL
- 支持附件图片 URL
- 基于 `NEXT_PUBLIC_MEMOS_API_URL` 拼接

### 缓存机制

#### 智能缓存
- 实现内存缓存服务（`lib/cache.ts`）
- 用户信息缓存 10 分钟
- 自动去重，避免重复请求
- 支持缓存命中/未命中日志

### 调试工具

#### 新增端点
- `/api/debug` - API 诊断端点
  - 返回完整的诊断信息
  - 显示 memos 和用户数据
  - 显示头像状态

- `/api/test-users` - 用户 API 测试端点
  - 测试 Memos 用户 API
  - 返回详细的测试结果

#### 调试页面
- `/debug` 页面 - 可视化调试界面
  - 实时显示数据加载状态
  - 显示用户信息和头像
  - 错误信息和调试说明

### 文档

#### 新增文档
- `AVATAR_DEBUG.md` - 头像显示问题排查
  - 问题分析和解决方法
  - 调试步骤
  - 常见问题 FAQ

- `CACHE_STRATEGY.md` - 缓存策略说明
  - 内存缓存 vs Redis 缓存
  - Redis 集成方案
  - 性能对比和推荐方案

- `CREATOR_FIELD_FIX.md` - Creator 字段修复
  - 字段格式问题
  - 正则表达式解析
  - 数据流说明

- `URL_RESOLUTION_FIX.md` - URL 解析修复
  - 相对路径处理
  - 自动拼接逻辑
  - 示例和测试方法

- `QUICK_START.md` - 快速排查指南
  - 立即检查步骤
  - 常见情况处理
  - 测试工具说明

- `INFINITE_SCROLL.md` - 无限滚动功能说明
  - 实现细节
  - 性能优化
  - 用户体验流程

- `SCROLL_LOADING_TEST.md` - 无限滚动测试指南
  - 快速测试
  - 详细测试清单
  - 性能指标

- `INFINITE_SCROLL_SUMMARY.md` - 无限滚动实现总结
  - 需求总结
  - 技术实现
  - 代码变更统计

#### 更新文档
- `README.md` - 更新项目说明
  - 添加用户头像功能
  - 添加缓存机制说明
  - 添加调试页面说明

### 类型安全

#### TypeScript 类型
- 新增 `User` 接口（Memos 用户类型）
- 扩展 `Memo` 接口（添加 `user` 字段）
- 完善类型定义和注释

### 代码质量

#### 优化和改进
- 修复 React key props 警告（使用唯一 key）
- 添加详细的控制台日志（方便调试）
- 完善错误处理和降级逻辑
- 优化 API 调用和数据转换

### API 兼容性

- 向后兼容旧版本 Memos API
- 支持多种 creator 字段格式
- 灵活的查询参数和排序
