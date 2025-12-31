# WebDAV Markdown 集成说明

## 概述

博客和项目已改造为从 WebDAV 云存储读取 Markdown 文件，并使用 ISR（增量静态重新生成）优化性能。

## 架构

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js 项目                        │
├─────────────────────────────────────────────────────────────┤
│                                                     │
│  WebDAV 云存储                                      │
│  ┌──────────────┐      ┌──────────────────────────┐ │
│  │ /Blog 文件夹 │──────▶│  /api/posts           │ │
│  │ *.md 文件   │      │  (ISR: 1小时)         │ │
│  └──────────────┘      └──────────────────────────┘ │
│                          │                        │
│  ┌──────────────┐      ▼                        │
│  │ /Projects 文件夹│──────▶│  /api/projects        │ │
│  │ *.md 文件   │      │  (ISR: 1小时)         │ │
│  └──────────────┘      └──────────────────────────┘ │
│                          │                        │
│                     ▼     ▼                     │
│            前端页面 + React Query 缓存             │
│                                                     │
└─────────────────────────────────────────────────────────────┘
```

## 配置步骤

### 1. 选择 WebDAV 服务

推荐服务（任选其一）：

| 服务 | 网址 | 特点 |
|------|------|------|
| **RaiDrive** | raidrive.com | Windows 客户端，支持 OneDrive、Google Drive |
| **Koofr** | koofr.eu | 欧洲，隐私友好 |
| **CloudMounter** | cloudmounter.net | 多云支持 |
| **Storage Made Easy** | storagemadeeasy.com | 企业级 |
| **OwnCloud/NextCloud** | - | 自建，完全控制 |

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local` 并填写：

```env
WEBDAV_URL=https://your-webdav-service.com/remote.php/webdav/
WEBDAV_USERNAME=your_username
WEBDAV_PASSWORD=your_password
WEBDAV_BLOG_PATH=/Blog
WEBDAV_PROJECT_PATH=/Projects
```

### 3. 创建文件夹

在 WebDAV 服务中创建：
- `/Blog` - 存放博客文章
- `/Projects` - 存放项目介绍

### 4. 创建 Markdown 文件

#### 博客文章格式

```markdown
---
title: "文章标题"
date: "2025-12-30"
excerpt: "文章摘要，将显示在列表页"
tags: ["标签1", "标签2"]
author: "作者名称"
coverImage: "https://example.com/image.jpg"
---

# 文章内容

这里是正文内容...

## 小节

更多内容...
```

#### 项目格式

```markdown
---
name: "项目名称"
description: "简短描述"
longDescription: "详细描述"
technologies: ["Next.js", "TypeScript", "Tailwind CSS"]
thumbnail: "https://example.com/thumb.jpg"
status: "active"
featured: true
links:
  demo: "https://demo.example.com"
  github: "https://github.com/user/repo"
  docs: "https://docs.example.com"
---

# 项目介绍

项目详细介绍...
```

## Obsidian 同步配置

### 方法 1：Obsidian WebDAV 插件

1. 安装 **"Obsidian WebDAV"** 插件
2. 配置：
   - URL：你的 WebDAV 地址
   - 用户名/密码
   - 远程路径：`/Blog` 或 `/Projects`
3. 选择同步间隔
4. 开始编辑！

### 方法 2：RaiDrive（推荐 Windows 用户）

1. 下载安装 [RaiDrive](https://raidrive.com)
2. 添加 OneDrive 账户
3. 启用 WebDAV 功能（RaiDrive 会提供 WebDAV 地址）
4. Obsidian 连接到 RaiDrive 的 WebDAV 地址

### 方法 3：直接编辑

直接在 WebDAV 服务的网页界面中编辑 Markdown 文件。

## ISR 配置

所有 API 路由都配置了 ISR，每小时自动重新验证一次：

| 路由 | revalidate 时间 |
|------|--------------|
| `/api/posts` | 3600s (1小时) |
| `/api/posts/[slug]` | 3600s (1小时) |
| `/api/projects` | 3600s (1小时) |

## 性能优化

- **React Query 客户端缓存**：10分钟内不重复请求
- **ISR 服务端缓存**：1小时后后台自动更新
- **并发读取**：批量读取多个文件，减少等待时间

## 故障排除

### 错误：WebDAV not configured

检查 `.env.local` 中的 `WEBDAV_URL` 是否配置。

### 错误：Authentication failed

检查用户名和密码是否正确，URL 是否正确。

### 错误：File not found

检查文件名和 slug 是否匹配（`slugify` 会转换文件名为小写并替换空格）。

### 错误：ENAMETOOLONG

WebDAV URL 太长，检查是否有多余路径。

## 下一步

1. 选择并注册 WebDAV 服务
2. 创建 Blog 和 Projects 文件夹
3. 配置 `.env.local`
4. 配置 Obsidian WebDAV 插件
5. 创建示例 Markdown 文件测试
6. 运行 `npm run dev` 验证

## WebDAV URL 示例

不同服务的 URL 格式可能不同：

```
# RaiDrive
WEBDAV_URL=http://localhost:3000/webdav

# Koofr
WEBDAV_URL=https://app.koofr.net/dav/Koofr/

# NextCloud
WEBDAV_URL=https://nextcloud.your-domain.com/remote.php/webdav/

# OwnCloud
WEBDAV_URL=https://owncloud.your-domain.com/remote.php/webdav/
```
