'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { blogApi } from '@/lib/api';
import { type Post } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      try {
        const data = await blogApi.getPosts();
        setPosts(data);
      } catch (error) {
        console.error('Error loading posts:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />
      
      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-neon-lime neon-text-pink">博客</span>
            </h1>
            <p className="text-gray-300">分享技术心得与生活感悟</p>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-12">加载中...</div>
          ) : posts.length > 0 ? (
            <div className="space-y-8">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="block group"
                >
                  <article className="bg-bg-card border border-neon-lime/30 rounded-lg overflow-hidden hover:border-neon-lime transition-all hover:shadow-[0_0_20px_rgba(204,255,0,0.3)]">
                    {post.coverImage && (
                      <div className="aspect-video overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                        <time>
                          {format(new Date(post.date), 'yyyy年MM月dd日', { locale: zhCN })}
                        </time>
                        {post.author && <span>·</span>}
                        {post.author && <span>{post.author}</span>}
                      </div>
                      
                      <h2 className="text-2xl font-bold text-gray-100 mb-3 group-hover:text-neon-lime transition-colors">
                        {post.title}
                      </h2>
                      
                      <p className="text-gray-400 mb-4 line-clamp-2">{post.excerpt}</p>
                      
                      <div className="flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 text-sm bg-neon-orange/20 text-neon-orange rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12 border border-dashed border-gray-700 rounded-lg">
              暂无文章，敬请期待！
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
