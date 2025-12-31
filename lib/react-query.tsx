'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

/**
 * React Query 客户端配置
 * 提供自动缓存、请求去重、重试等功能
 */
export function ReactQueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // 缓存时间 5 分钟
            staleTime: 5 * 60 * 1000,
            // 数据在缓存中保留 10 分钟
            gcTime: 10 * 60 * 1000,
            // 窗口重新聚焦时自动重新获取数据
            refetchOnWindowFocus: false,
            // 重新连接时自动重新获取数据
            refetchOnReconnect: true,
            // 组件挂载时不自动重新获取数据（如果有缓存）
            refetchOnMount: false,
            // 请求失败时的重试配置
            retry: 1,
            // 重试延迟
            retryDelay: 1000,
          },
        },
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
