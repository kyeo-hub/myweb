/**
 * Notion API 客户端
 * 用于从 Notion 数据库获取博客和项目数据
 */

import { Client, isFullPage, isFullBlock } from '@notionhq/client';
import type {
  BlockObjectResponse,
  PageObjectResponse,
  PartialBlockObjectResponse,
} from '@notionhq/client';

import type {
  NotionPage,
  NotionDatabase,
  Article,
  NotionProject,
  BlogProperties,
  ProjectProperties,
} from './types';

// Notion 客户端实例
let notionClient: Client | null = null;

// 自定义类型定义（基于 Notion API 实际格式）
type PageProperties = Record<string, any>;

// Notion 属性类型（简化版）
interface NotionTitleProperty {
  title: Array<{ plain_text: string }>;
}

interface NotionRichTextProperty {
  rich_text: Array<{ plain_text: string }>;
}

interface NotionCheckboxProperty {
  checkbox: boolean;
}

interface NotionDateProperty {
  date: { start: string } | null;
}

interface NotionMultiSelectProperty {
  multi_select: Array<{ id: string; name: string; color: string }>;
}

interface NotionSelectProperty {
  select: { id: string; name: string; color: string } | null;
}

interface NotionUrlProperty {
  url: string | null;
}

// 获取 cover URL 的辅助函数
function getCoverUrl(cover: any): string | undefined {
  if (!cover) return undefined;
  if (cover.type === 'external') return cover.external?.url;
  if (cover.type === 'file') return cover.file?.url;
  return undefined;
}

/**
 * 带超时的 Promise
 */
async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]);
}

/**
 * 带重试机制的异步函数
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 5,
  baseDelay = 1000,
  timeoutMs = 30000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      // 为每次尝试添加超时
      const result = await withTimeout(fn(), timeoutMs);
      return result;
    } catch (error: any) {
      lastError = error;
      const isNetworkError = error?.code === 'ECONNRESET' || error?.code === 'ENOTFOUND' || error?.code === 'ETIMEDOUT';

      console.warn(`[Notion] Attempt ${i + 1}/${maxRetries} failed:`, {
        error: error?.message || error,
        code: error?.code,
        isNetworkError
      });

      if (i < maxRetries - 1) {
        // 指数退避
        const waitTime = baseDelay * Math.pow(2, i);
        console.log(`[Notion] Retrying in ${waitTime}ms...`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
    }
  }

  console.error('[Notion] All retry attempts failed');
  throw lastError;
}

/**
 * 初始化 Notion 客户端
 */
export function initNotionClient() {
  const notionToken = process.env.NOTION_TOKEN;
  const blogDatabaseId = process.env.NOTION_BLOG_DATABASE_ID;
  const projectDatabaseId = process.env.NOTION_PROJECT_DATABASE_ID;

  if (!notionToken) {
    console.warn('[Notion] NOTION_TOKEN is not configured');
    return null;
  }

  notionClient = new Client({
    auth: notionToken,
  });

  console.log('[Notion] Client initialized', {
    hasBlogDatabase: !!blogDatabaseId,
    hasProjectDatabase: !!projectDatabaseId,
  });

  return notionClient;
}

/**
 * 获取 Notion 客户端实例
 */
export function getNotionClient(): Client {
  if (!notionClient) {
    return initNotionClient()!;
  }
  return notionClient;
}

/**
 * 从 Notion 页面提取内容（支持分页）
 */
async function getPageContent(pageId: string): Promise<string> {
  try {
    console.log('[Notion] Fetching page content for:', pageId);
    const client = getNotionClient();

    // 第一步：检索页面信息（单独重试）
    const page = await withRetry(
      () => client.pages.retrieve({ page_id: pageId }),
      3,
      1000,
      15000
    );

    if (!isFullPage(page)) {
      console.warn('[Notion] Page is not a full page');
      return '';
    }

    console.log('[Notion] Page retrieved successfully, fetching blocks...');

    // 第二步：获取页面的所有块（支持分页，单独重试）
    let allBlocks: any[] = [];
    let startCursor: string | undefined;
    let hasMore = true;
    let pageCount = 0;
    const MAX_PAGES = 10; // 最多获取 10 页，防止无限循环

    while (hasMore && pageCount < MAX_PAGES) {
      pageCount++;
      const blocksResponse = await withRetry(
        () =>
          client.blocks.children.list({
            block_id: pageId,
            start_cursor: startCursor,
            page_size: 100,
          }),
        3,
        1000,
        15000
      );

      console.log(`[Notion] Page ${pageCount}: Fetched ${blocksResponse.results.length} blocks`);
      allBlocks = allBlocks.concat(blocksResponse.results);

      hasMore = blocksResponse.has_more;
      startCursor = blocksResponse.next_cursor || undefined;
    }

    console.log(`[Notion] Total blocks fetched: ${allBlocks.length} (${pageCount} pages)`);

    // 过滤完整的块
    const fullBlocks = allBlocks.filter(isFullBlock);
    console.log(`[Notion] ${fullBlocks.length} full blocks after filtering`);

    if (fullBlocks.length === 0) {
      console.warn('[Notion] No content blocks found in page');
      return '';
    }

    // 将块转换为 Markdown
    const markdown = blocksToMarkdown(fullBlocks);
    console.log('[Notion] Converted blocks to markdown, length:', markdown.length);

    return markdown;
  } catch (error: any) {
    console.error('[Notion] Error getting page content:', {
      message: error?.message,
      code: error?.code,
      stack: error?.stack,
    });
    return '';
  }
}

/**
 * 将 Notion 块转换为 Markdown
 */
function blocksToMarkdown(blocks: BlockObjectResponse[]): string {
  if (!blocks || blocks.length === 0) {
    return '';
  }

  return blocks
    .map((block) => blockToMarkdown(block))
    .filter(Boolean)
    .join('\n\n');
}

/**
 * 将 rich_text 数组转换为纯文本
 */
function richTextToPlainText(richText: Array<{ plain_text: string }> | null | undefined): string {
  if (!richText || richText.length === 0) {
    return '';
  }
  return richText.map((t) => t.plain_text).join('');
}

/**
 * 将单个 Notion 块转换为 Markdown
 */
function blockToMarkdown(block: BlockObjectResponse): string {
  if (!isFullBlock(block)) {
    return '';
  }

  switch (block.type) {
    case 'paragraph':
      return richTextToPlainText(block.paragraph.rich_text);

    case 'heading_1':
      return `# ${richTextToPlainText(block.heading_1.rich_text)}`;

    case 'heading_2':
      return `## ${richTextToPlainText(block.heading_2.rich_text)}`;

    case 'heading_3':
      return `### ${richTextToPlainText(block.heading_3.rich_text)}`;

    case 'bulleted_list_item':
      return `- ${richTextToPlainText(block.bulleted_list_item.rich_text)}`;

    case 'numbered_list_item':
      return `1. ${richTextToPlainText(block.numbered_list_item.rich_text)}`;

    case 'to_do':
      return `- [${block.to_do.checked ? 'x' : ' '}] ${richTextToPlainText(block.to_do.rich_text)}`;

    case 'quote':
      return `> ${richTextToPlainText(block.quote.rich_text)}`;

    case 'divider':
      return '---';

    case 'code':
      const code = richTextToPlainText(block.code.rich_text);
      const language = block.code.language || '';
      return `\`\`\`${language}\n${code}\n\`\`\``;

    case 'callout':
      return `> **${block.callout.icon || 'ℹ️'}** ${richTextToPlainText(block.callout.rich_text)}`;

    case 'toggle':
      const toggleText = richTextToPlainText(block.toggle.rich_text);
      return `\n<details>\n<summary>${toggleText}</summary>\n\n（内容已折叠）\n</details>\n`;

    case 'image':
      const image = block.image;
      if (image.type === 'external') {
        return `![${richTextToPlainText(image.caption) || 'Image'}](${image.external.url})`;
      } else if (image.type === 'file') {
        return `![${richTextToPlainText(image.caption) || 'Image'}](${image.file.url})`;
      }
      return '';

    case 'video':
      const video = block.video;
      if (video.type === 'external') {
        return `[🎥 视频链接](${video.external.url})`;
      } else if (video.type === 'file') {
        return `[🎥 视频链接](${video.file.url})`;
      }
      return '';

    case 'file':
      const file = block.file;
      if (file.type === 'external') {
        return `[📎 文件: ${richTextToPlainText(file.caption)}](${file.external.url})`;
      } else if (file.type === 'file') {
        return `[📎 文件: ${richTextToPlainText(file.caption)}](${file.file.url})`;
      }
      return '';

    case 'link_preview':
      return `[🔗 链接预览]`;

    case 'bookmark':
      const caption = richTextToPlainText(block.bookmark.caption);
      return `[${caption || block.bookmark.url}](${block.bookmark.url})`;

    case 'table':
      return `\n[📊 表格]\n`;

    case 'table_row':
      return '';

    // 复合块类型（包含子块）
    case 'synced_block':
      return `[🔄 同步块 - 内容已在其他页面定义]\n`;

    case 'child_database':
      return `[🗃️ 子数据库]\n`;

    case 'child_page':
      const childPageTitle = richTextToPlainText(block.child_page?.rich_text || []);
      return `\n[📄 子页面: ${childPageTitle}]\n`;

    case 'column_list':
      return `\n[📐 多列布局]\n`;

    case 'column':
      return '';

    default:
      console.log('[Notion] Unsupported block type:', block.type);
      return '';
  }
}

/**
 * 获取文章列表
 */
export async function getArticles(): Promise<Article[]> {
  try {
    const databaseId = process.env.NOTION_BLOG_DATABASE_ID;

    if (!databaseId) {
      console.warn('[Notion] NOTION_BLOG_DATABASE_ID is not configured');
      return [];
    }

    const client = getNotionClient();

    // 使用 databases.query 查询（带重试和超时）
    const response = await withRetry(
      () =>
        client.databases.query({
          database_id: databaseId,
        }),
      5,
      1500,
      30000
    );

    console.log(`[Notion] Found ${response.results.length} pages in blog database`);

    // 批量处理页面，避免单个请求耗时过长
    const batchSize = 5; // 每批最多 5 个
    const articles: Article[] = [];

    for (let i = 0; i < response.results.length; i += batchSize) {
      const batch = response.results.slice(i, i + batchSize);
      console.log(`[Notion] Processing batch ${Math.floor(i / batchSize) + 1}: pages ${i + 1}-${Math.min(i + batchSize, response.results.length)}`);

      // 并发获取这批页面的 blocks
      const batchResults = await Promise.all(
        batch.map(async (page: any) => {
          if (!isFullPage(page)) {
            return null;
          }

          try {
            const blocks = await getPageBlocks(page.id);
            const content = blocksToMarkdown(blocks);
            const props = page.properties as PageProperties;

            // 获取标题
            const titleProp = props.title as NotionTitleProperty | undefined;
            const title = titleProp?.title?.[0]?.plain_text || '';

            // 获取 slug
            const slugProp = props.slug as NotionRichTextProperty | undefined;
            const slug = slugProp?.rich_text?.[0]?.plain_text || page.id;

            // 获取日期
            const dateProp = props.date as NotionDateProperty | undefined;
            const date = dateProp?.date?.start || page.created_time;

            // 获取摘要
            const excerptProp = props.excerpt as NotionRichTextProperty | undefined;
            const excerpt = excerptProp?.rich_text?.[0]?.plain_text || '';

            // 获取标签
            const tagsProp = props.tags as NotionMultiSelectProperty | undefined;
            const tags = tagsProp?.multi_select?.map((tag) => tag.name) || [];

            // 获取状态
            const statusProp = props.status as NotionSelectProperty | undefined;
            const status = statusProp?.select?.name;

            return {
              id: page.id,
              title,
              slug,
              date,
              excerpt,
              content,
              blocks,
              tags,
              status,
              coverImage: getCoverUrl(page.cover),
            };
          } catch (error) {
            console.error(`[Notion] Error processing article ${page.id}:`, error);
            return null;
          }
        })
      );

      // 过滤掉失败的结果并添加到文章列表
      const validArticles = batchResults.filter(Boolean) as Article[];
      articles.push(...validArticles);

      // 批次之间添加延迟，避免限流
      if (i + batchSize < response.results.length) {
        console.log('[Notion] Waiting before next batch...');
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    console.log(`[Notion] Successfully processed ${articles.length} articles`);
    return articles;
  } catch (error) {
    console.error('[Notion] Error getting articles:', error);
    return [];
  }
}

/**
 * 根据 slug 获取单篇文章（包含完整块数据）
 */
export async function getArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const databaseId = process.env.NOTION_BLOG_DATABASE_ID;

    if (!databaseId) {
      console.warn('[Notion] NOTION_BLOG_DATABASE_ID is not configured');
      return null;
    }

    const client = getNotionClient();
    console.log('[Notion] Querying blog database for slug:', slug);

    // 使用 databases.query 查询（带重试和超时）
    const response = await withRetry(
      () =>
        client.databases.query({
          database_id: databaseId,
        }),
      5,
      1500,
      30000
    );

    console.log(`[Notion] Found ${response.results.length} pages in database, searching for slug: ${slug}`);

    // 打印所有页面的 slug，用于调试
    const allSlugs = response.results
      .filter(isFullPage)
      .map((p: any) => {
        const props = p.properties as PageProperties;
        const slugProp = props.slug as NotionRichTextProperty | undefined;
        const titleProp = props.title as NotionTitleProperty | undefined;
        return {
          id: p.id,
          slug: slugProp?.rich_text?.[0]?.plain_text || '',
          title: titleProp?.title?.[0]?.plain_text || '',
        };
      });

    console.log('[Notion] All available slugs:', allSlugs.map(s => s.slug));

    // 查找匹配的 slug
    const page = response.results.find((p: any) => {
      if (!isFullPage(p)) return false;
      const props = p.properties as PageProperties;
      const slugProp = props.slug as NotionRichTextProperty | undefined;
      return slugProp?.rich_text?.[0]?.plain_text === slug;
    });

    if (!page || !isFullPage(page)) {
      console.log('[Notion] Page not found for slug:', slug);
      return null;
    }

    console.log('[Notion] Page found:', page.id);

    // 获取原始块数据（不转换为 Markdown）
    const blocks = await getPageBlocks(page.id);
    const content = blocksToMarkdown(blocks); // 保留 Markdown 作为 fallback

    const props = page.properties as PageProperties;

    // 获取标题
    const titleProp = props.title as NotionTitleProperty | undefined;
    const title = titleProp?.title?.[0]?.plain_text || '';

    // 获取日期
    const dateProp = props.date as NotionDateProperty | undefined;
    const date = dateProp?.date?.start || page.created_time;

    // 获取摘要
    const excerptProp = props.excerpt as NotionRichTextProperty | undefined;
    const excerpt = excerptProp?.rich_text?.[0]?.plain_text || '';

    // 获取标签
    const tagsProp = props.tags as NotionMultiSelectProperty | undefined;
    const tags = tagsProp?.multi_select?.map((tag) => tag.name) || [];

    // 获取状态
    const statusProp = props.status as NotionSelectProperty | undefined;
    const status = statusProp?.select?.name;

    return {
      id: page.id,
      title,
      slug,
      date,
      excerpt,
      content,
      blocks, // 添加原始块数据
      tags,
      status,
      coverImage: getCoverUrl(page.cover),
    };
  } catch (error) {
    console.error('[Notion] Error getting article by slug:', error);
    return null;
  }
}

/**
 * 从 Notion 页面提取原始块数据（支持分页和递归）
 */
async function getPageBlocks(pageId: string): Promise<any[]> {
  try {
    console.log('[Notion] Fetching page blocks for:', pageId);
    const client = getNotionClient();

    let allBlocks: any[] = [];
    let startCursor: string | undefined;
    let hasMore = true;
    let pageCount = 0;
    const MAX_PAGES = 10;

    // 第一步：获取所有块（分页）
    while (hasMore && pageCount < MAX_PAGES) {
      pageCount++;
      const blocksResponse = await withRetry(
        () =>
          client.blocks.children.list({
            block_id: pageId,
            start_cursor: startCursor,
            page_size: 100,
          }),
        3,
        1000,
        15000
      );

      console.log(`[Notion] Page ${pageCount}: Fetched ${blocksResponse.results.length} blocks`);
      allBlocks = allBlocks.concat(blocksResponse.results);

      hasMore = blocksResponse.has_more;
      startCursor = blocksResponse.next_cursor || undefined;
    }

    console.log(`[Notion] Total blocks fetched: ${allBlocks.length} (${pageCount} pages)`);

    // 第二步：递归获取有 children 的块（如同步块、嵌套列表等）
    const blocksWithChildren = allBlocks.filter((block: any) => block.has_children);
    console.log(`[Notion] Found ${blocksWithChildren.length} blocks with children`);

    if (blocksWithChildren.length > 0) {
      // 批量获取 children，避免太多并发请求
      const batchSize = 3; // 每次最多 3 个并发
      for (let i = 0; i < blocksWithChildren.length; i += batchSize) {
        const batch = blocksWithChildren.slice(i, i + batchSize);
        await Promise.all(
          batch.map((block) => fetchBlockChildren(block.id, client))
        );

        // 添加延迟，避免限流
        if (i + batchSize < blocksWithChildren.length) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    }

    return allBlocks;
  } catch (error: any) {
    console.error('[Notion] Error getting page blocks:', error);
    return [];
  }
}

/**
 * 递归获取块的子块
 */
async function fetchBlockChildren(blockId: string, client: any): Promise<void> {
  try {
    const response = await withRetry(
      () =>
        client.blocks.children.list({
          block_id: blockId,
          page_size: 100,
        }),
      2,
      1000,
      10000
    );

    console.log(`[Notion] Fetched ${response.results.length} children for block ${blockId}`);
  } catch (error) {
    console.error(`[Notion] Error fetching children for block ${blockId}:`, error);
  }
}

/**
 * 获取项目列表
 */
export async function getProjects(): Promise<NotionProject[]> {
  try {
    const databaseId = process.env.NOTION_PROJECT_DATABASE_ID;

    if (!databaseId) {
      console.warn('[Notion] NOTION_PROJECT_DATABASE_ID is not configured');
      return [];
    }

    const client = getNotionClient();
    console.log('[Notion] Querying project database...');

    // 使用 databases.query 查询（带重试和超时）
    const response = await withRetry(
      () =>
        client.databases.query({
          database_id: databaseId,
        }),
      5,
      1500,
      30000
    );

    console.log(`[Notion] Found ${response.results.length} pages in project database`);

    const projects = response.results.map((page: any) => {
      if (!isFullPage(page)) {
        return null;
      }

      const props = page.properties as PageProperties;

      // 获取名称
      const nameProp = props.name as NotionTitleProperty | undefined;
      const name = nameProp?.title?.[0]?.plain_text || '';

      // 获取描述
      const descriptionProp = props.description as NotionRichTextProperty | undefined;
      const description = descriptionProp?.rich_text?.[0]?.plain_text || '';

      // 获取技术栈
      const techProp = props.technologies as NotionMultiSelectProperty | undefined;
      const technologies = techProp?.multi_select?.map((tech) => tech.name) || [];

      // 获取缩略图
      const thumbnailProp = props.thumbnail as NotionUrlProperty | undefined;
      const thumbnail = thumbnailProp?.url || getCoverUrl(page.cover);

      // 获取链接
      const demoProp = props.demo as NotionUrlProperty | undefined;
      const linksProp = props.links as NotionUrlProperty | undefined;
      const docsProp = props.docs as NotionUrlProperty | undefined;

      // 获取状态
      const statusProp = props.status as NotionSelectProperty | undefined;
      const status = mapProjectStatus(statusProp?.select?.name || 'active');

      // 获取精选标志
      const featuredProp = props.featured as NotionCheckboxProperty | undefined;
      const featured = featuredProp?.checkbox || false;

      return {
        id: page.id,
        name,
        description,
        technologies,
        thumbnail,
        links: {
          demo: demoProp?.url,
          github: linksProp?.url,
          docs: docsProp?.url,
        },
        status,
        featured,
        createdAt: page.created_time,
        updatedAt: page.last_edited_time,
      };
    });

    return projects.filter(Boolean) as NotionProject[];
  } catch (error) {
    console.error('[Notion] Error getting projects:', error);
    return [];
  }
}

/**
 * 映射项目状态
 */
function mapProjectStatus(status: string): 'active' | 'maintenance' | 'archived' {
  switch (status?.toLowerCase()) {
    case 'active':
      return 'active';
    case 'maintenance':
      return 'maintenance';
    case 'archived':
      return 'archived';
    default:
      return 'active';
  }
}

/**
 * 获取精选项目
 */
export async function getFeaturedProjects(): Promise<NotionProject[]> {
  const projects = await getProjects();
  return projects.filter((project) => project.featured);
}
