/**
 * Microsoft Graph API 客户端（OneDrive）
 */

import { ClientSecretCredential } from '@azure/identity';
import { Client } from '@microsoft/microsoft-graph-client';
import 'isomorphic-fetch';

// 配置
const TENANT_ID = process.env.MICROSOFT_TENANT_ID || '';
const CLIENT_ID = process.env.MICROSOFT_CLIENT_ID || '';
const CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET || '';
const ONE_DRIVE_FOLDER_ID = process.env.ONE_DRIVE_FOLDER_ID || '';

let graphClient: Client | null = null;

/**
 * 初始化 Graph 客户端
 */
export function initGraphClient() {
  if (!TENANT_ID || !CLIENT_ID || !CLIENT_SECRET) {
    console.warn('[OneDrive] Missing required environment variables');
    return null;
  }

  const credential = new ClientSecretCredential(TENANT_ID, CLIENT_ID, CLIENT_SECRET);
  graphClient = Client.initWithMiddleware({
    authProvider: {
      getAccessToken: async () => {
        const token = await credential.getToken('https://graph.microsoft.com/.default');
        return token.token;
      },
    },
  });

  console.log('[OneDrive] Graph client initialized');
  return graphClient;
}

/**
 * 获取 Graph 客户端实例
 */
export function getGraphClient(): Client {
  if (!graphClient) {
    return initGraphClient()!;
  }
  return graphClient;
}

/**
 * 获取文件夹下的所有文件
 */
export async function getFilesInFolder(folderId?: string) {
  try {
    const client = getGraphClient();

    // 如果没有指定文件夹，从根目录的特定文件夹读取
    const driveItem = folderId ? `/drives/me/items/${folderId}` : '/me/drive/root/children';

    const response = await client.api(driveItem).select('id,name,webUrl,lastModifiedDateTime').get();

    console.log('[OneDrive] Files in folder:', response.value?.length || 0);
    return response.value || [];
  } catch (error) {
    console.error('[OneDrive] Error getting files:', error);
    return [];
  }
}

/**
 * 获取文件内容
 */
export async function getFileContent(itemId: string): Promise<string> {
  try {
    const client = getGraphClient();

    const response = await client.api(`/me/drive/items/${itemId}/content`).get();

    return response as string;
  } catch (error) {
    console.error('[OneDrive] Error getting file content:', error);
    throw error;
  }
}

/**
 * 根据文件名查找文件
 */
export async function findFileByName(folderId: string | undefined, fileName: string) {
  try {
    const files = await getFilesInFolder(folderId);
    return files.find((file: any) => file.name === fileName) || null;
  } catch (error) {
    console.error('[OneDrive] Error finding file:', error);
    return null;
  }
}

/**
 * 搜索文件
 */
export async function searchFiles(searchTerm: string) {
  try {
    const client = getGraphClient();

    const response = await client.api('/me/drive/root/search(q=\'\'' + searchTerm + '\')').get();

    return response.value || [];
  } catch (error) {
    console.error('[OneDrive] Error searching files:', error);
    return [];
  }
}
