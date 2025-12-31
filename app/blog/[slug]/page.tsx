'use client';

import { use } from 'react';
import Link from 'next/link';
import { useBlogPost } from '@/lib/api';
import { type Post } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { MDXContent } from '@/components/MDXContent';

export default function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  console.log('[Page] Requested slug:', slug);

  const { data: post, isLoading, error } = useBlogPost(slug);

  // 添加调试信息
  console.log('[Page] Post data:', {
    id: post?.id,
    title: post?.title,
    hasBlocks: !!post?.blocks,
    blocksLength: post?.blocks?.length,
    hasContent: !!post?.content,
    contentLength: post?.content?.length,
  });

  if (error) {
    console.error('[Page] Error loading post:', error);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen diagonal-gradient">
        <Navigation />
        <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-400 py-12">加载中...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen diagonal-gradient">
        <Navigation />
        <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl font-bold text-gray-300 mb-4">文章未找到</h1>
            <p className="text-gray-400 mb-8">您访问的文章不存在或已被删除。</p>
            <Link
              href="/blog"
              className="px-6 py-3 bg-neon-lime text-black font-bold rounded-lg hover:bg-neon-cyan transition-colors"
            >
              返回博客列表
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />
      
      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-neon-cyan hover:text-neon-lime mb-8 transition-all duration-200 group"
          >
            <svg
              className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-medium">返回博客列表</span>
          </Link>

          {post.coverImage && (
            <div className="aspect-[2/1] overflow-hidden rounded-2xl mb-10 border-2 border-neon-lime/30 shadow-2xl group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          )}

          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-lime via-neon-cyan to-neon-orange mb-6 pb-4">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 bg-gray-900/50 px-4 py-3 rounded-lg border border-gray-800">
              {post.author && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-neon-lime"></div>
                  <span className="text-gray-300">{post.author}</span>
                </div>
              )}
              {post.author && <span className="text-gray-600">·</span>}
              {post.date && (
                <time className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-neon-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{format(new Date(post.date), 'yyyy年MM月dd日', { locale: zhCN })}</span>
                </time>
              )}
            </div>
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${tag}`}
                  className="group px-4 py-2 text-sm font-medium bg-gradient-to-r from-neon-orange/20 to-neon-orange/10 text-neon-orange rounded-full border border-neon-orange/30 hover:border-neon-orange hover:bg-neon-orange hover:text-black transition-all duration-200"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          <div className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 md:p-8 lg:p-10 shadow-2xl">
            <MDXContent content={post.content} />
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
