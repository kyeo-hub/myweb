'use client';

import { useEffect, useState } from 'react';

interface DiagnosticData {
  success: boolean;
  timestamp?: string;
  summary?: {
    memosCount: number;
    usersCount: number;
  };
  memos?: Array<{
    id: number;
    content: string;
    creatorId: number;
    creatorName: string;
    hasUserAttached: boolean;
  }>;
  users?: Array<{
    id: number;
    displayName?: string;
    username?: string;
    hasAvatar: boolean;
    avatarUrl?: string;
    avatarUrlStartsWithHttp?: boolean;
  }>;
  error?: string;
  stack?: string;
}

export default function DebugPage() {
  const [diagnostics, setDiagnostics] = useState<DiagnosticData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDiagnostics() {
      try {
        const response = await fetch('/api/debug');
        const data = await response.json();
        setDiagnostics(data);
      } catch (error) {
        setDiagnostics({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchDiagnostics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-4">Memos API 调试</h1>
          <div className="text-gray-400">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Memos API 调试</h1>

        {/* Summary */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">摘要</h2>
          {diagnostics?.success ? (
            <>
              <div className="text-green-400 mb-2">✅ API 调用成功</div>
              <div className="text-gray-300">
                <div>Memos 数量: <span className="text-neon-cyan font-bold">{diagnostics.summary?.memosCount}</span></div>
                <div>用户数量: <span className="text-neon-pink font-bold">{diagnostics.summary?.usersCount}</span></div>
              </div>
            </>
          ) : (
            <div className="text-red-400 mb-2">
              ❌ API 调用失败
              <div className="text-gray-400 mt-2">{diagnostics?.error}</div>
            </div>
          )}
        </div>

        {/* Memos */}
        {diagnostics?.memos && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Memos 列表</h2>
            {diagnostics.memos.length === 0 ? (
              <div className="text-gray-400">没有找到 Memos</div>
            ) : (
              <div className="space-y-4">
                {diagnostics.memos.map((memo) => (
                  <div key={memo.id} className="bg-gray-700 rounded p-4">
                    <div className="text-sm text-gray-400 mb-2">ID: {memo.id}</div>
                    <div className="text-gray-200 mb-2">{memo.content}</div>
                    <div className="text-sm space-y-1">
                      <div>
                        创建者 ID: <span className="text-neon-cyan">{memo.creatorId}</span>
                      </div>
                      <div>
                        创建者名称: <span className="text-neon-pink">{memo.creatorName}</span>
                      </div>
                      <div>
                        是否附加用户信息: <span className={memo.hasUserAttached ? 'text-green-400' : 'text-yellow-400'}>
                          {memo.hasUserAttached ? '✅ 是' : '⚠️ 否'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {diagnostics?.users && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4">用户列表</h2>
            {diagnostics.users.length === 0 ? (
              <div className="text-gray-400">没有找到用户</div>
            ) : (
              <div className="space-y-4">
                {diagnostics.users.map((user) => (
                  <div key={user.id} className="bg-gray-700 rounded p-4">
                    <div className="flex items-center gap-4 mb-4">
                      {user.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.displayName || user.username}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-neon-pink flex items-center justify-center text-black font-bold text-2xl">
                          {(user.displayName || user.username || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="text-lg font-bold text-white">
                          {user.displayName || user.username}
                        </div>
                        <div className="text-sm text-gray-400">ID: {user.id}</div>
                      </div>
                    </div>
                    <div className="text-sm space-y-1">
                      <div>
                        用户名: <span className="text-neon-cyan">{user.username}</span>
                      </div>
                      <div>
                        显示名称: <span className="text-neon-pink">{user.displayName || '未设置'}</span>
                      </div>
                      <div>
                        头像: <span className={user.hasAvatar ? 'text-green-400' : 'text-yellow-400'}>
                          {user.hasAvatar ? '✅ 有' : '⚠️ 无'}
                        </span>
                      </div>
                      {user.avatarUrl && (
                        <>
                          <div>
                            URL 类型: <span className={user.avatarUrlStartsWithHttp ? 'text-green-400' : 'text-yellow-400'}>
                              {user.avatarUrlStartsWithHttp ? '✅ 完整 URL' : '⚠️ 相对路径（已拼接）'}
                            </span>
                          </div>
                          <div>
                            头像 URL: <span className="text-gray-400 text-xs break-all">{user.avatarUrl}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Error Details */}
        {diagnostics?.error && (
          <div className="bg-red-900/50 rounded-lg p-6 mt-6">
            <h2 className="text-xl font-bold text-white mb-4">错误详情</h2>
            <div className="text-red-400">{diagnostics.error}</div>
            {diagnostics.stack && (
              <details className="mt-4">
                <summary className="cursor-pointer text-gray-400">查看堆栈跟踪</summary>
                <pre className="mt-2 text-xs text-gray-500 overflow-auto">{diagnostics.stack}</pre>
              </details>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-gray-800 rounded-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-white mb-4">调试说明</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>打开浏览器开发者工具（F12）</li>
            <li>切换到 Console 标签页</li>
            <li>查看日志中的 [API] 和 [Cache] 标记</li>
            <li>如果头像不显示，检查用户是否有设置 avatarUrl</li>
            <li>如果用户信息未加载，检查 API 返回的数据格式</li>
          </ol>
        </div>

        {/* Cache Info */}
        <div className="bg-gray-800 rounded-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-white mb-4">缓存机制</h2>
          <div className="text-gray-300 space-y-2">
            <p>当前使用<strong className="text-neon-cyan">内存缓存</strong>，缓存时间：10 分钟</p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>相同的用户 ID 只会请求一次 API</li>
              <li>刷新页面如果缓存未过期会使用缓存</li>
              <li>缓存过期后会自动重新获取数据</li>
              <li>可以通过控制台日志查看缓存命中情况</li>
            </ul>
            <p className="mt-4 text-sm text-gray-400">
              如需使用 Redis 缓存，请查看 <code className="bg-gray-700 px-2 py-1 rounded">CACHE_STRATEGY.md</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
