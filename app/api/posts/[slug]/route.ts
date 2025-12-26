import { NextResponse } from 'next/server';
import { type Post } from '@/lib/types';

// 模拟数据库查询
const posts: Post[] = [
  {
    id: '1',
    slug: 'hello-world',
    title: 'Hello World',
    date: '2024-12-25',
    excerpt: '欢迎来到我的个人博客！这是第一篇文章，介绍网站的建立过程。',
    content: `# Hello World

欢迎来到我的个人博客！

这是第一篇文章，介绍网站的建立过程。

## 技术栈

本网站使用以下技术构建：

- **Next.js 14+** - React 框架
- **TypeScript** - 类型安全的 JavaScript
- **Tailwind CSS** - 实用优先的 CSS 框架
- **MDX** - Markdown 扩展

## 配色方案

采用了**反主流冲突配色**的设计理念：

- **霓虹粉** (#ff00ff)
- **霓虹青** (#00ffff)
- **霓虹紫** (#9900ff)
- **霓虹橙** (#ff6600)
- **霓虹柠** (#ccff00)

这种高对比度的配色方案让网站在视觉上更具冲击力和个性。

## 功能模块

网站包含以下主要模块：

1. **说说** - 接入 Memos API，分享生活点滴
2. **相册** - 展示摄影作品
3. **博客** - 技术文章和生活感悟
4. **项目** - 展示个人项目作品

敬请期待更多内容！`,
    tags: ['介绍', '开始'],
    author: '我',
    coverImage: 'https://picsum.photos/1200/600?random=15',
  },
  {
    id: '2',
    slug: 'nextjs-tutorial',
    title: 'Next.js 入门指南',
    date: '2024-12-20',
    excerpt: '学习 Next.js 框架的基础知识和最佳实践，包括路由、渲染、API 等核心概念。',
    content: `# Next.js 入门指南

本文将介绍 Next.js 的基础知识。

## 什么是 Next.js？

Next.js 是一个 React 框架，提供了以下功能：

- 服务端渲染 (SSR)
- 静态站点生成 (SSG)
- 文件系统路由
- API Routes
- 图片优化
- 国际化支持

## App Router

Next.js 13+ 引入了新的 App Router：

\`\`\`
app/
├── layout.tsx
├── page.tsx
├── blog/
│   ├── page.tsx
│   └── [slug]/
│       └── page.tsx
\`\`\`

## SSR vs SSG

选择合适的渲染策略很重要：

| 策略 | 适用场景 | 特点 |
|------|---------|------|
| SSR | 动态内容 | 服务端渲染 |
| SSG | 静态内容 | 构建时生成 |
| ISR | 更新频率低 | 定时重新生成 |
| CSR | 交互性强 | 客户端渲染 |

## 开始使用

\`\`\`bash
npx create-next-app@latest my-app
cd my-app
npm run dev
\`\`\`

访问 http://localhost:3000 即可查看效果。`,
    tags: ['Next.js', '教程', '前端'],
    author: '我',
    coverImage: 'https://picsum.photos/1200/600?random=16',
  },
  {
    id: '3',
    slug: 'tailwind-color-schemes',
    title: 'Tailwind CSS 配色方案设计',
    date: '2024-12-15',
    excerpt: '探索如何使用 Tailwind CSS 创建独特的配色方案，包括霓虹色系和冲突配色。',
    content: `# Tailwind CSS 配色方案设计

设计独特的配色方案是网站视觉设计的关键。

## 冲突配色的概念

冲突配色是指使用在色轮上相对或相邻的颜色，创造强烈的视觉对比。

## 霓虹色系

霓虹色是一组高饱和度、高亮度的颜色：

- Pink: #ff00ff
- Cyan: #00ffff
- Purple: #9900ff
- Orange: #ff6600
- Lime: #ccff00
- Yellow: #ffff00

## 在 Tailwind 中使用

在 \`globals.css\` 中定义自定义颜色：

\`\`\`css
:root {
  --neon-pink: #ff00ff;
  --neon-cyan: #00ffff;
  --neon-purple: #9900ff;
}

@theme inline {
  --color-neon-pink: var(--neon-pink);
  --color-neon-cyan: var(--neon-cyan);
  --color-neon-purple: var(--neon-purple);
}
\`\`\`

然后在组件中使用：

\`\`\`tsx
<div className="text-neon-pink neon-glow-pink">
  Hello World
</div>
\`\`\`

## 最佳实践

1. **控制使用**：霓虹色适合强调，不宜大面积使用
2. **深色背景**：在深色背景上效果更佳
3. **对比度**：确保文字可读性
4. **一致性**：保持配色方案的一致性`,
    tags: ['Tailwind CSS', '设计', '配色'],
    author: '我',
    coverImage: 'https://picsum.photos/1200/600?random=17',
  },
  {
    id: '4',
    slug: 'memos-integration',
    title: 'Memos API 集成指南',
    date: '2024-12-10',
    excerpt: '介绍如何将 Memos 集成到个人网站，介绍说说功能。',
    content: `# Memos API 集成指南

Memos 是一个开源的笔记和备忘录工具，提供 RESTful API。

## API 端点

### 获取 Memos

\`\`\`
GET /api/v1/memos
\`\`\`

参数：
- \`limit\`: 返回数量
- \`offset\`: 偏移量
- \`creatorId\`: 创建者 ID
- \`rowStatus\`: 状态

### 创建 Memo

\`\`\`
POST /api/v1/memos
Content-Type: application/json

{
  "content": "这是一条新笔记",
  "visibility": "PUBLIC"
}
\`\`\`

## 集成到 Next.js

创建 API 客户端：

\`\`\`typescript
export const memosApi = {
  async getMemos(limit = 10): Promise<Memo[]> {
    const response = await fetch(
      \`\${MEMOS_API_URL}/api/v1/memos?limit=\${limit}\`
    );
    const data = await response.json();
    return data.data || [];
  }
};
\`\`\`

在组件中使用：

\`\`\`tsx
'use client';

import { useEffect, useState } from 'react';
import { memosApi } from '@/lib/api';

export default function MemosPage() {
  const [memos, setMemos] = useState([]);

  useEffect(() => {
    memosApi.getMemos().then(setMemos);
  }, []);

  return (
    <div>
      {memos.map(memo => (
        <div key={memo.id}>{memo.content}</div>
      ))}
    </div>
  );
}
\`\`\`

## 配置环境变量

在 \`.env.local\` 中配置：

\`\`\`
NEXT_PUBLIC_MEMOS_API_URL=https://your-memos-instance.com
\`\`\``,
    tags: ['Memos', 'API', '集成'],
    author: '我',
    coverImage: 'https://picsum.photos/1200/600?random=18',
  },
];

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const post = posts.find((p) => p.slug === params.slug);
  
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  
  return NextResponse.json(post);
}
