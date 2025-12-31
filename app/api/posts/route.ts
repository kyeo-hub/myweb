import { NextResponse } from 'next/server';
import { getDirectoryContents, getFileContents } from '@/lib/webdav/client';
import { parseMarkdown, fileToPost } from '@/lib/markdown/parser';
import { type Post } from '@/lib/types';

// ISR: 每小时重新验证一次
export const revalidate = 3600;

export async function GET() {
  try {
    // 检查是否配置了 WebDAV
    if (!process.env.WEBDAV_URL) {
      console.warn('[API] WebDAV not configured, using mock data');
      return NextResponse.json(getMockPosts());
    }

    const folderPath = process.env.WEBDAV_BLOG_PATH || '/Blog';
    const files = await getDirectoryContents(folderPath);

    // 过滤 Markdown 文件
    const mdFiles = files.filter((file: any) =>
      file.filename?.endsWith('.md') || file.filename?.endsWith('.MD')
    );

    console.log('[API] Found', mdFiles.length, 'Markdown files in WebDAV');
    console.log('[API] Files:', mdFiles.map(f => ({ filename: f.filename, basename: f.basename })));

    // 并发读取所有文件内容
    const posts: Post[] = [];

    await Promise.all(
      mdFiles.map(async (file: any) => {
        try {
          // 使用文件的 filename 而不是拼接路径
          // 因为 WebDAV 客户端可能已经配置了 base path
          const fileContent = await getFileContents(file.filename);
          const { metadata, markdown } = parseMarkdown<PostMetadata>(fileContent);
          const post = fileToPost(file, markdown, metadata);

          console.log('[API] Created post:', { id: post.id, slug: post.slug, title: post.title });

          posts.push(post);
        } catch (error) {
          console.error(`[API] Error reading file ${file.filename}:`, error);
        }
      })
    );

    // 按日期排序（最新的在前）
    posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    console.log('[API] Successfully loaded', posts.length, 'posts');

    return NextResponse.json(posts);
  } catch (error) {
    console.error('[API] Error fetching posts:', error);

    // 返回空数组，避免页面崩溃
    return NextResponse.json([], {
      status: 500,
      statusText: 'Internal Server Error',
    });
  }
}

// 模拟数据（当未配置 WebDAV 时使用）
function getMockPosts(): Post[] {
  return [
    {
      id: 'mock-1',
      slug: 'hello-world',
      title: 'Hello World',
      date: new Date().toISOString(),
      excerpt: '欢迎来到我的个人博客！这是第一篇文章。',
      content: '# Hello World\n\n欢迎来到我的个人博客！\n\n这是第一篇文章，介绍了博客的建立过程。',
      tags: ['介绍', '开始'],
      author: '我',
      coverImage: 'https://picsum.photos/1200/600?random=7',
    },
  ];
}
