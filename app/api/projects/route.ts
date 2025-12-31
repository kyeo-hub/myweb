import { NextResponse } from 'next/server';
import { getDirectoryContents, getFileContents } from '@/lib/webdav/client';
import { parseMarkdown, fileToProject } from '@/lib/markdown/parser';
import { type Project } from '@/lib/types';

// ISR: 每小时重新验证一次
export const revalidate = 3600;

export async function GET() {
  try {
    // 检查是否配置了 WebDAV
    if (!process.env.WEBDAV_URL) {
      console.warn('[API] WebDAV not configured, using mock data');
      return NextResponse.json(getMockProjects());
    }

    const folderPath = process.env.WEBDAV_PROJECT_PATH || '/Projects';
    const files = await getDirectoryContents(folderPath);

    // 过滤 Markdown 文件
    const mdFiles = files.filter((file: any) =>
      file.filename?.endsWith('.md') || file.filename?.endsWith('.MD')
    );

    console.log('[API] Found', mdFiles.length, 'Markdown files in WebDAV');

    // 并发读取所有文件内容
    const projects: Project[] = [];

    await Promise.all(
      mdFiles.map(async (file: any) => {
        try {
          // 使用文件的 filename 直接读取（不拼接路径）
          const fileContent = await getFileContents(file.filename);
          const { metadata, markdown } = parseMarkdown<ProjectMetadata>(fileContent);

          projects.push(fileToProject(file, markdown, metadata));
        } catch (error) {
          console.error(`[API] Error reading file ${file.filename}:`, error);
        }
      })
    );

    console.log('[API] Successfully loaded', projects.length, 'projects');

    return NextResponse.json(projects);
  } catch (error) {
    console.error('[API] Error fetching projects:', error);

    // 返回空数组，避免页面崩溃
    return NextResponse.json([], {
      status: 500,
      statusText: 'Internal Server Error',
    });
  }
}

// 模拟数据（当未配置 WebDAV 时使用）
function getMockProjects(): Project[] {
  return [
    {
      id: 'mock-1',
      name: '个人博客系统',
      description: '基于 Next.js 构建的现代化博客系统',
      technologies: ['Next.js', 'TypeScript', 'Tailwind CSS'],
      thumbnail: 'https://picsum.photos/600/400?random=4',
      links: {
        demo: 'https://demo.blog.com',
        github: 'https://github.com/example/blog',
      },
      status: 'active',
      featured: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}
