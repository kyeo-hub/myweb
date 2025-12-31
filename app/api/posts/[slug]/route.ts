import { NextResponse } from 'next/server';
import { getDirectoryContents, getFileContents } from '@/lib/webdav/client';
import { parseMarkdown, fileToPost, slugify } from '@/lib/markdown/parser';
import { type Post } from '@/lib/types';

// ISR: 每小时重新验证一次
export const revalidate = 3600;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    console.log(`[API] Fetching post with slug: ${slug}`);

    // 检查是否配置了 WebDAV
    if (!process.env.WEBDAV_URL) {
      console.warn('[API] WebDAV not configured');
      return NextResponse.json(null, {
        status: 404,
        statusText: 'Not Found',
      });
    }

    const folderPath = process.env.WEBDAV_BLOG_PATH || '/Blog';
    console.log(`[API] WebDAV URL: ${process.env.WEBDAV_URL}`);
    console.log(`[API] Blog path: ${folderPath}`);

    const files = await getDirectoryContents(folderPath);

    console.log(`[API] Found ${files.length} files in ${folderPath}`);
    console.log(`[API] Files:`, files.map((f: any) => ({
      filename: f.filename,
      basename: f.basename
    })));

    // 匹配文件：尝试多种方式（不区分大小写）
    let targetFile = files.find((file: any) => {
      // 使用 basename（只包含文件名）而不是 filename（可能包含完整路径）
      const baseName = file.basename || file.filename?.split('/').pop() || '';

      console.log(`[API] Checking file: ${baseName} vs slug: ${slug}`);

      // 1. 精确匹配 slug（去除 .md）- 不区分大小写
      if (baseName.replace(/\.md$/i, '').toLowerCase() === slug.toLowerCase()) return true;
      // 2. 精确匹配文件名（带 .md）- 不区分大小写
      if (baseName.toLowerCase() === `${slug}.md`.toLowerCase() || baseName.toLowerCase() === `${slug}.MD`.toLowerCase()) return true;

      return false;
    });

    // 如果还没有找到，可能需要读取所有文件来匹配 frontmatter 中的 slug
    if (!targetFile) {
      console.log(`[API] First attempt failed, trying frontmatter-based lookup for slug: ${slug}`);

      // 读取所有文件的 frontmatter 来匹配 slug
      const mdFiles = files.filter((file: any) =>
        file.filename?.endsWith('.md') || file.filename?.endsWith('.MD')
      );

      console.log(`[API] Found ${mdFiles.length} markdown files`);

      for (const file of mdFiles) {
        try {
          console.log(`[API] Checking file: ${(file as any).filename}`);
          const fileContent = await getFileContents((file as any).filename);
          const { metadata, markdown } = parseMarkdown<PostMetadata>(fileContent);

          console.log(`[API] File ${(file as any).filename} metadata.slug: ${metadata.slug}`);

          if (metadata.slug === slug) {
            console.log(`[API] Found match via frontmatter: ${(file as any).filename}`);
            const post = fileToPost(file, markdown, metadata);
            return NextResponse.json(post);
          }
        } catch (error) {
          console.error(`[API] Error reading file ${(file as any).filename}:`, error);
        }
      }

      console.log(`[API] File not found for slug: ${slug}`);
      console.log(`[API] Checked ${mdFiles.length} files, none matched slug: ${slug}`);
      return NextResponse.json(null, {
        status: 404,
        statusText: 'Not Found',
      });
    }

    // 使用文件的 filename 直接读取（不拼接路径）
    const fileContent = await getFileContents((targetFile as any).filename);
    const { metadata, markdown } = parseMarkdown<PostMetadata>(fileContent);

    console.log(`[API] File found: ${(targetFile as any).filename}, content length: ${fileContent.length}`);
    console.log(`[API] Metadata:`, metadata);

    // 构造 Post 对象
    const post = fileToPost(targetFile, markdown, metadata);

    console.log(`[API] Returning post:`, {
      id: post.id,
      slug: post.slug,
      title: post.title,
      hasContent: !!post.content,
      contentLength: post.content?.length
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error('[API] Error fetching post:', error);

    return NextResponse.json(null, {
      status: 500,
      statusText: 'Internal Server Error',
    });
  }
}
