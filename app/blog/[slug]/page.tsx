'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { blogApi } from '@/lib/api';
import { type Post } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { MDXRemote } from 'next-mdx-remote/rsc';

export default function PostPage({ params }: { params: { slug: string } }) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPost() {
      try {
        const data = await blogApi.getPostBySlug(params.slug);
        setPost(data);
      } catch (error) {
        console.error('Error loading post:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [params.slug]);

  if (loading) {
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
            className="inline-flex items-center text-neon-cyan hover:text-neon-lime mb-8 transition-colors"
          >
            <span className="mr-2">←</span> 返回博客列表
          </Link>

          {post.coverImage && (
            <div className="aspect-[2/1] overflow-hidden rounded-lg mb-8 border border-neon-lime/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-100 mb-4">
              {post.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              {post.author && <span>作者: {post.author}</span>}
              <span>·</span>
              <time>
                {format(new Date(post.date), 'yyyy年MM月dd日', { locale: zhCN })}
              </time>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?tag=${tag}`}
                className="px-3 py-1 text-sm bg-neon-orange/20 text-neon-orange rounded-full hover:bg-neon-orange hover:text-black transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>

          <div className="bg-bg-card border border-neon-lime/30 rounded-lg p-6 md:p-8">
            <div className="prose prose-invert max-w-none">
              <MDXRemote source={post.content} />
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
