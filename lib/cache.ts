/**
 * 简单的内存缓存服务
 * 用于缓存用户信息等频繁访问的数据
 */

interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

class CacheService {
  private cache: Map<string, CacheItem<any>> = new Map();

  /**
   * 获取缓存数据
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) {
      return null;
    }

    // 检查是否过期
    if (Date.now() > item.timestamp + item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  /**
   * 设置缓存数据
   */
  set<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  /**
   * 删除缓存数据
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 获取或设置缓存（如果不存在则通过 fetcher 获取）
   */
  async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 5 * 60 * 1000
  ): Promise<T> {
    // 先尝试从缓存获取
    const cached = this.get<T>(key);
    if (cached !== null) {
      console.log(`[Cache] Hit for key: ${key}`);
      return cached;
    }

    // 缓存未命中，调用 fetcher
    console.log(`[Cache] Miss for key: ${key}, fetching...`);
    const data = await fetcher();
    this.set(key, data, ttl);
    return data;
  }
}

// 导出单例
export const cacheService = new CacheService();

// 生成缓存键的辅助函数
export const cacheKeys = {
  user: (userId: number | string) => `user:${userId}`,
  memos: (pageSize: number, pageToken?: string) => `memos:${pageSize}:${pageToken || 'none'}`,
  publicMemos: (pageSize: number) => `public_memos:${pageSize}`,
};
