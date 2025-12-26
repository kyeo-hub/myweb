'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { memosApi, projectsApi } from '@/lib/api';
import { type Memo, type Project } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function Home() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [memosResult, projectsData] = await Promise.all([
          memosApi.getMemosWithUsers(3),
          projectsApi.getFeaturedProjects(),
        ]);
        // 将用户信息附加到每个 memo 上
        const memosWithUsers = memosResult.memos.map((memo) => ({
          ...memo,
          user: memosResult.users.get(memo.creatorId),
        }));
        setMemos(memosWithUsers);
        setFeaturedProjects(projectsData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />
      
      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="text-neon-pink neon-text-pink glitch-hover">欢迎来到</span>{' '}
                <span className="text-neon-cyan neon-text-cyan glitch-hover">我的世界</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
                记录生活点滴，分享技术心得，展示项目成果
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  href="/blog"
                  className="px-8 py-3 bg-neon-pink text-black font-bold rounded-lg hover:bg-neon-cyan transition-colors neon-glow-pink"
                >
                  阅读博客
                </Link>
                <Link
                  href="/projects"
                  className="px-8 py-3 border-2 border-neon-cyan text-neon-cyan font-bold rounded-lg hover:bg-neon-cyan hover:text-black transition-colors"
                >
                  查看项目
                </Link>
              </div>
            </div>
          </div>
          
          {/* 装饰性背景 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-neon-pink/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-neon-cyan/10 rounded-full blur-3xl" />
        </section>

        {/* 最新说说 */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 bg-black/30">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-neon-pink">最新说说</h2>
              <Link href="/memos" className="text-neon-cyan hover:text-neon-lime transition-colors">
                查看更多 →
              </Link>
            </div>
            
            {loading ? (
              <div className="text-center text-gray-400">加载中...</div>
            ) : memos.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {memos.map((memo, index) => (
                  <div
                    key={memo.id || index}
                    className="bg-bg-card border border-neon-pink/30 rounded-lg p-6 hover:border-neon-pink transition-colors group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      {memo.user?.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={memo.user.avatarUrl}
                          alt={memo.user.displayName || memo.user.username}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-neon-pink/50 hover:ring-neon-pink transition-all"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-neon-pink flex items-center justify-center text-black font-bold ring-2 ring-neon-pink/50 hover:ring-neon-pink transition-all">
                          {(memo.user?.displayName || memo.user?.username || memo.creatorName).charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-gray-100 text-sm">
                          {memo.user?.displayName || memo.user?.username || memo.creatorName}
                        </div>
                        <div className="text-gray-400 text-xs">
                          {formatDistanceToNow(new Date(memo.createdTs * 1000), { addSuffix: true, locale: zhCN })}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-200 mb-4 line-clamp-3">{memo.content}</p>
                    <div className="flex flex-wrap gap-2">
                      {memo.tags.map((tag, tagIndex) => (
                        <span
                          key={`${tag}-${tagIndex}`}
                          className="px-2 py-1 text-xs bg-neon-purple/20 text-neon-purple rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                暂无说说，敬请期待！
              </div>
            )}
          </div>
        </section>

        {/* 精选项目 */}
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-neon-cyan">精选项目</h2>
              <Link href="/projects" className="text-neon-pink hover:text-neon-orange transition-colors">
                查看更多 →
              </Link>
            </div>
            
            {loading ? (
              <div className="text-center text-gray-400">加载中...</div>
            ) : featuredProjects.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredProjects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-bg-card border border-neon-cyan/30 rounded-lg overflow-hidden hover:border-neon-cyan transition-all hover:transform hover:-translate-y-1 group"
                  >
                    <div className="aspect-video bg-gray-800 relative overflow-hidden">
                      {project.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.thumbnail}
                          alt={project.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          暂无图片
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-100 mb-2">{project.name}</h3>
                      <p className="text-gray-400 mb-4 line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-1 text-xs bg-neon-lime/20 text-neon-lime rounded"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        {project.links.github && (
                          <a
                            href={project.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-center px-4 py-2 bg-neon-pink/20 text-neon-pink rounded hover:bg-neon-pink hover:text-black transition-colors"
                          >
                            GitHub
                          </a>
                        )}
                        {project.links.demo && (
                          <a
                            href={project.links.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-center px-4 py-2 bg-neon-cyan/20 text-neon-cyan rounded hover:bg-neon-cyan hover:text-black transition-colors"
                          >
                            Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                暂无项目，敬请期待！
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
