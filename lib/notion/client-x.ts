/**
 * Notion 客户端（使用 notion-client，适用于 react-notion-x）
 * 这里的 API 是非官方的，专门为 react-notion-x 设计
 */

import { NotionAPI } from 'notion-client';

let notionClient: NotionAPI | null = null;

/**
 * 初始化 Notion 客户端
 */
export function initNotionClientX() {
  notionClient = new NotionAPI({
    authToken: process.env.NOTION_TOKEN_V2 || process.env.NOTION_TOKEN, // 使用 NOTION_TOKEN 或 NOTION_TOKEN_V2
    activeUser: process.env.NOTION_ACTIVE_USER, // 可选的 activeUser
  });

  console.log('[NotionClientX] Client initialized');
  return notionClient;
}

/**
 * 获取 Notion 客户端实例
 */
export function getNotionClientX(): NotionAPI {
  if (!notionClient) {
    return initNotionClientX();
  }
  return notionClient;
}

/**
 * 获取页面 recordMap（用于 react-notion-x）
 */
export async function getPageRecordMap(pageId: string) {
  try {
    const client = getNotionClientX();
    console.log('[NotionClientX] Fetching page recordMap for:', pageId);

    const recordMap = await client.getPage(pageId);
    console.log('[NotionClientX] RecordMap fetched successfully');

    return recordMap;
  } catch (error) {
    console.error('[NotionClientX] Error fetching recordMap:', error);
    throw error;
  }
}

/**
 * 获取数据库页面列表
 * notion-client 也支持从数据库查询，但我们需要知道数据库 ID
 */
export async function getDatabasePages(databaseId: string) {
  try {
    const client = getNotionClientX();
    console.log('[NotionClientX] Querying database:', databaseId);

    const recordMap = await client.getPage(databaseId);
    console.log('[NotionClientX] Database recordMap fetched');

    return recordMap;
  } catch (error) {
    console.error('[NotionClientX] Error querying database:', error);
    throw error;
  }
}
