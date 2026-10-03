'use client';

import { useEffect, useState } from 'react';
import { getApps, type FpkApp } from '@/lib/apps';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';

const CATEGORY_TEXT: Record<string, string> = {
  media: '影音',
  system: '系统',
  network: '网络',
  download: '下载',
};

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return (bytes / 1024 / 1024 / 1024).toFixed(1) + ' GB';
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  return (bytes / 1024).toFixed(0) + ' KB';
}

export default function AppsPage() {
  const [apps, setApps] = useState<FpkApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getApps()
      .then(setApps)
      .catch((error) => console.error('Error loading apps:', error))
      .finally(() => setLoading(false));
  }, []);

  const copySourceUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/apps.json`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error('copy failed');
    }
  };

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />

      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-neon-purple neon-text-cyan">应用</span>
            </h1>
            <p className="text-gray-300">我为飞牛 fnOS 开发的应用，可下载 fpk 或直接添加第三方源安装</p>
            <button
              onClick={copySourceUrl}
              className="mt-6 px-6 py-2 rounded-lg font-medium transition-colors bg-neon-purple text-black hover:bg-neon-purple/80"
            >
              {copied ? '✓ 已复制源地址' : '复制第三方源地址 (apps.json)'}
            </button>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-20">加载中...</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {apps.map((app) => (
                <div
                  key={app.slug}
                  className="bg-gray-900/60 border border-gray-800 rounded-xl p-6 hover:border-neon-purple/50 transition-colors flex flex-col"
                >
                  <div className="flex items-start gap-4 mb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={app.icon_url}
                      alt={app.display_name}
                      className="w-16 h-16 rounded-lg object-contain bg-gray-800"
                    />
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-white truncate">{app.display_name}</h2>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded bg-neon-lime/20 text-neon-lime">
                          v{app.version}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                          {CATEGORY_TEXT[app.category ?? ''] ?? app.category ?? '应用'}
                        </span>
                        {app.platforms.map((p) => (
                          <span key={p} className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-400 mb-4 flex-1">{app.description}</p>

                  <div className="space-y-2">
                    {app.platforms.map((p) => {
                      const url = app.files[p];
                      if (!url) return null;
                      return (
                        <a
                          key={p}
                          href={url}
                          className="block w-full text-center px-4 py-2 rounded-lg font-medium transition-colors bg-neon-purple text-black hover:bg-neon-purple/80"
                        >
                          下载 {p === 'x86' ? 'x86_64' : 'ARM'} 版
                        </a>
                      );
                    })}
                    {app.homepage_url && (
                      <a
                        href={app.homepage_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full text-center px-4 py-2 rounded-lg font-medium transition-colors bg-gray-800 text-gray-300 hover:bg-gray-700"
                      >
                        项目主页
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 bg-gray-900/40 border border-gray-800 rounded-xl p-6 text-sm text-gray-400">
            <h3 className="text-white font-bold mb-2">如何在飞牛 fnOS 中安装</h3>
            <ol className="list-decimal list-inside space-y-1">
              <li>打开飞牛「应用中心」→ 右上角设置 → 第三方软件源；</li>
              <li>点击上方「复制第三方源地址」并粘贴添加；</li>
              <li>回到应用中心列表，即可搜索并一键安装本站应用。</li>
            </ol>
            <p className="mt-2">也可以直接下载对应架构的 fpk 文件，在应用中心手动安装。</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
