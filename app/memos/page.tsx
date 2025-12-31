'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { memosApi } from '@/lib/api';
import { type Memo, type User } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function MemosPage() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [users, setUsers] = useState<Map<number, User>>(new Map());
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageToken, setPageToken] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(true);

  const observerTarget = useRef<HTMLDivElement>(null);

  // 加载更多 memos
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const { memos: memosData, nextPageToken } = await memosApi.getMemos(
        10,
        pageToken,
        undefined,
        undefined,
        'NORMAL',
        'display_time desc'
      );

      // 收集用户 ID
      const userIds = new Set<number>();
      memosData.forEach((memo) => {
        if (memo.creatorId) {
          userIds.add(memo.creatorId);
        }
      });

      // 获取用户信息（批量获取）
      const usersMap = new Map<number, User>();
      await Promise.all(
        Array.from(userIds).map(async (userId) => {
          try {
            const user = await memosApi.getUser(userId);
            usersMap.set(userId, user);
          } catch (error) {
            console.error(`Error fetching user ${userId}:`, error);
          }
        })
      );

      // 将用户信息附加到每个 memo 上
      const memosWithUsers = memosData.map((memo) => ({
        ...memo,
        user: usersMap.get(memo.creatorId),
      }));

      // 追加 memos 和合并用户数据
      setMemos((prev) => [...prev, ...memosWithUsers]);
      setUsers((prev) => new Map([...prev, ...usersMap]));
      setPageToken(nextPageToken);
      setHasMore(!!nextPageToken);
    } catch (error) {
      console.error('Error loading more memos:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, pageToken]);

  // 首次加载
  useEffect(() => {
    async function loadMemos() {
      try {
        const { memos: memosData, users: usersData, nextPageToken } = await memosApi.getMemosWithUsers(10);
        // 将用户信息附加到每个 memo 上
        const memosWithUsers = memosData.map((memo) => ({
          ...memo,
          user: usersData.get(memo.creatorId),
        }));
        setMemos(memosWithUsers);
        setUsers(usersData);
        setPageToken(nextPageToken);
        setHasMore(!!nextPageToken); // 如果有 nextPageToken，说明还有更多数据
      } catch (error) {
        console.error('Error loading memos:', error);
      } finally {
        setLoading(false);
      }
    }
    loadMemos();
  }, []);

  // Intersection Observer 用于无限滚动
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 1.0 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [loadMore]);

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />
      
      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-neon-pink neon-text-pink">说说</span>
            </h1>
            <p className="text-gray-300">记录生活中的点滴和想法</p>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-12">加载中...</div>
          ) : memos.length > 0 ? (
            <>
              <div className="space-y-6">
                {memos.map((memo, index) => (
                  <div
                    key={memo.id || index}
                    className="bg-bg-card border border-neon-pink/30 rounded-lg p-6 hover:border-neon-pink transition-all hover:shadow-[0_0_20px_rgba(255,0,255,0.3)]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {memo.user?.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={memo.user.avatarUrl}
                            alt={memo.user.displayName || memo.user.username}
                            className="w-12 h-12 rounded-full object-cover ring-2 ring-neon-pink/50 hover:ring-neon-pink transition-all"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-neon-pink flex items-center justify-center text-black font-bold text-lg ring-2 ring-neon-pink/50 hover:ring-neon-pink transition-all">
                            {(memo.user?.displayName || memo.user?.username || memo.creatorName).charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-gray-100 text-lg">
                            {memo.user?.displayName || memo.user?.username || memo.creatorName}
                          </div>
                          <div className="text-sm text-gray-400">
                            {formatDistanceToNow(new Date(memo.createdTs * 1000), {
                              addSuffix: true,
                              locale: zhCN,
                            })}
                          </div>
                        </div>
                      </div>
                      {memo.visibility === 'PRIVATE' && (
                        <span className="px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded">
                          私密
                        </span>
                      )}
                    </div>

                    <div className="text-gray-200 mb-4 whitespace-pre-wrap">{memo.content}</div>

                    {memo.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {memo.tags.map((tag, tagIndex) => (
                          <span
                            key={`${tag}-${tagIndex}`}
                            className="px-3 py-1 text-sm bg-neon-purple/20 text-neon-purple rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {memo.resources.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-4">
                        {memo.resources.map((resource, resourceIndex) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={resource.id || resourceIndex}
                            src={resource.blob.externalLink}
                            alt={resource.filename}
                            className="w-full h-40 object-cover rounded-lg"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* 加载更多触发器 */}
              {hasMore && (
                <div ref={observerTarget} className="text-center py-8">
                  {loadingMore ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-neon-pink border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-gray-400">加载更多...</span>
                    </div>
                  ) : (
                    <div className="text-gray-500 text-sm">滚动加载更多</div>
                  )}
                </div>
              )}

              {!hasMore && memos.length > 10 && (
                <div className="text-center py-8 text-gray-500 text-sm">
                  没有更多了
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-gray-400 py-12 border border-dashed border-gray-700 rounded-lg">
              暂无说说，敬请期待！
              <br />
              <span className="text-sm">配置 Memos API 后即可同步你的说说</span>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
