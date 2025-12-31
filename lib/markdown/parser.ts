/**
 * Markdown 解析工具
 */

import matter from 'gray-matter';
import type { Post, Project } from '@/lib/types';

export interface PostMetadata {
  slug?: string; // 自定义 slug（可选）
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  author?: string;
  coverImage?: string;
}

export interface ProjectMetadata {
  name: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  thumbnail?: string;
  status?: 'active' | 'maintenance' | 'archived';
  featured?: boolean;
  links?: {
    demo?: string;
    github?: string;
    docs?: string;
  };
}

/**
 * 解析 Markdown 文件的 frontmatter 和内容
 */
export function parseMarkdown<T extends PostMetadata | ProjectMetadata>(rawContent: string) {
  const { data, content, excerpt } = matter(rawContent, {
    excerpt_separator: '<!--more-->',
  });

  return {
    metadata: data as T,
    markdown: content.trim(),
    excerpt: excerpt || data.excerpt || '',
  };
}

/**
 * 从文件名生成 slug
 */
export function slugify(fileName: string): string {
  return fileName
    .replace(/\.md$/i, '') // 移除 .md 扩展名
    .toLowerCase()
    .replace(/\s+/g, '-') // 空格转 -
    .replace(/[^\w-]+/g, ''); // 移除非单词字符
}

/**
 * 将文件数据转换为 Post
 */
export function fileToPost(file: any, markdown: string, metadata: PostMetadata): Post {
  // 优先使用 frontmatter 中的 slug，否则使用 slugified 的文件名
  // 使用 basename（只包含文件名）而不是 filename（可能包含完整路径）
  const baseName = file.basename || file.filename?.split('/').pop() || '';
  const slug = metadata.slug || slugify(baseName);

  return {
    id: file.filename || file.basename,
    slug,
    title: metadata.title || slug.replace(/-/g, ' '),
    date: metadata.date || file.lastmod || new Date().toISOString(),
    excerpt: metadata.excerpt,
    content: markdown,
    tags: metadata.tags || [],
    author: metadata.author || '我',
    coverImage: metadata.coverImage,
    filename: file.filename || file.basename,
  };
}

/**
 * 将文件数据转换为 Project
 */
export function fileToProject(file: any, markdown: string, metadata: ProjectMetadata): Project {
  // 使用 basename（只包含文件名）而不是 filename（可能包含完整路径）
  const baseName = file.basename || file.filename?.split('/').pop() || '';

  return {
    id: file.filename || file.basename,
    name: metadata.name || baseName?.replace(/\.md$/i, '') || 'Untitled',
    description: metadata.description || '',
    longDescription: metadata.longDescription,
    technologies: metadata.technologies || [],
    thumbnail: metadata.thumbnail,
    links: metadata.links || {},
    status: metadata.status || 'active',
    featured: metadata.featured || false,
    createdAt: file.lastmod || new Date().toISOString(),
    updatedAt: file.lastmod || new Date().toISOString(),
  };
}
