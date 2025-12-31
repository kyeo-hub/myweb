/**
 * WebDAV 客户端
 * 用于连接支持 WebDAV 的云存储服务
 */

import { createClient, DAVFile } from 'webdav';

let webdavClient: ReturnType<typeof createClient> | null = null;

/**
 * 初始化 WebDAV 客户端
 */
export function initWebDAVClient() {
  const WEBDAV_URL = process.env.WEBDAV_URL;
  const WEBDAV_USERNAME = process.env.WEBDAV_USERNAME;
  const WEBDAV_PASSWORD = process.env.WEBDAV_PASSWORD;

  if (!WEBDAV_URL || !WEBDAV_USERNAME || !WEBDAV_PASSWORD) {
    console.warn('[WebDAV] Missing required environment variables');
    return null;
  }

  webdavClient = createClient(WEBDAV_URL, {
    username: WEBDAV_USERNAME,
    password: WEBDAV_PASSWORD,
  });

  console.log('[WebDAV] Client initialized:', WEBDAV_URL);
  return webdavClient;
}

/**
 * 获取 WebDAV 客户端实例
 */
export function getWebDAVClient() {
  if (!webdavClient) {
    return initWebDAVClient();
  }
  return webdavClient;
}

/**
 * 获取目录内容
 */
export async function getDirectoryContents(path: string = '/'): Promise<DAVFile[]> {
  try {
    const client = getWebDAVClient();
    if (!client) return [];

    const contents = await client.getDirectoryContents(path);
    console.log('[WebDAV] Directory contents:', path, contents.length, 'items');

    return contents as DAVFile[];
  } catch (error) {
    console.error('[WebDAV] Error getting directory contents:', error);
    return [];
  }
}

/**
 * 获取文件内容
 */
export async function getFileContents(path: string): Promise<string> {
  try {
    const client = getWebDAVClient();
    if (!client) throw new Error('WebDAV client not initialized');

    console.log('[WebDAV] Fetching file content for path:', path);

    // 确保路径格式正确
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;

    const content = await client.getFileContents(normalizedPath, { format: 'text' });

    console.log('[WebDAV] File content loaded:', normalizedPath, (content as string).length, 'bytes');

    return content as string;
  } catch (error) {
    console.error('[WebDAV] Error getting file contents:', error);
    throw error;
  }
}

/**
 * 根据 slug 查找文件
 */
export async function findFileBySlug(folderPath: string, slug: string): Promise<DAVFile | null> {
  try {
    const files = await getDirectoryContents(folderPath);

    // 将 slug 转换回可能的文件名
    const possibleNames = [
      `${slug}.md`,
      `${slug}.MD`,
      `${slug}.mdx`,
    ];

    for (const name of possibleNames) {
      const file = files.find((f: DAVFile) => f.filename === name);
      if (file) return file;
    }

    return null;
  } catch (error) {
    console.error('[WebDAV] Error finding file:', error);
    return null;
  }
}

/**
 * 检查文件是否存在
 */
export async function fileExists(path: string): Promise<boolean> {
  try {
    const client = getWebDAVClient();
    if (!client) return false;

    await client.stat(path);
    return true;
  } catch (error: any) {
    if (error?.status === 404) return false;
    throw error;
  }
}

