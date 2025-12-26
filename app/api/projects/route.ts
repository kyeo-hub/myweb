import { NextResponse } from 'next/server';
import { type Project } from '@/lib/types';

// 这里可以改为从数据库或文件系统读取数据
// 当前使用示例数据
const projects: Project[] = [
  {
    id: '1',
    name: '个人博客系统',
    description: '基于 Next.js 构建的现代化博客系统',
    longDescription: '一个功能完整的个人博客系统，支持 Markdown 写作、标签分类、评论等功能。采用 Next.js 14+ App Router 架构，使用 Tailwind CSS 实现响应式设计。',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'MDX'],
    thumbnail: 'https://picsum.photos/600/400?random=10',
    links: {
      github: 'https://github.com/example/blog',
      demo: 'https://demo.blog.com',
    },
    status: 'active',
    featured: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'API 网关服务',
    description: '高性能的微服务 API 网关',
    longDescription: '支持负载均衡、限流、认证等多种功能的 API 网关服务。基于 Go 语言开发，使用 Redis 做缓存，PostgreSQL 做数据持久化。',
    technologies: ['Go', 'Redis', 'PostgreSQL', 'gRPC'],
    thumbnail: 'https://picsum.photos/600/400?random=11',
    links: {
      github: 'https://github.com/example/gateway',
      docs: 'https://docs.gateway.com',
    },
    status: 'active',
    featured: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: '相册管理系统',
    description: '现代化的图片管理和展示平台',
    longDescription: '支持图片上传、分类、搜索、分享等功能。使用 React 构建前端，Node.js + Express 构建后端，MongoDB 存储图片元数据，AWS S3 存储图片文件。',
    technologies: ['React', 'Node.js', 'MongoDB', 'AWS S3', 'Multer'],
    thumbnail: 'https://picsum.photos/600/400?random=12',
    links: {
      github: 'https://github.com/example/gallery',
    },
    status: 'active',
    featured: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: '实时聊天应用',
    description: '基于 WebSocket 的实时聊天应用',
    longDescription: '支持单聊、群聊、消息推送等功能。使用 Socket.io 实现实时通信，Express.js 作为后端框架，MongoDB 存储聊天记录。',
    technologies: ['React', 'Socket.io', 'Express', 'MongoDB', 'Redis'],
    thumbnail: 'https://picsum.photos/600/400?random=13',
    links: {
      github: 'https://github.com/example/chat',
      demo: 'https://chat.example.com',
    },
    status: 'maintenance',
    featured: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: '任务管理工具',
    description: '简单的任务管理和协作工具',
    longDescription: '支持任务创建、分配、截止日期设置等功能。使用 Vue 3 构建 UI，FastAPI 作为后端，SQLite 作为数据库。',
    technologies: ['Vue 3', 'FastAPI', 'SQLite', 'Pinia'],
    thumbnail: 'https://picsum.photos/600/400?random=14',
    links: {
      github: 'https://github.com/example/tasks',
    },
    status: 'archived',
    featured: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export async function GET() {
  return NextResponse.json(projects);
}
