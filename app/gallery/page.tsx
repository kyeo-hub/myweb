'use client';

import { useEffect, useState, useRef } from 'react';
import { galleryApi } from '@/lib/api';
import { type Photo } from '@/lib/types';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { useState as useHookState } from 'react';

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useHookState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const pendingPhotoIndexRef = useRef<number | null>(null);

  useEffect(() => {
    async function loadPhotos() {
      try {
        setLoading(true);
        const response = await galleryApi.getPhotos(page, 20);
        setPhotos(response.data);
        setHasMore(response.hasMore || false);
        setTotal(response.total);

        // 如果有待选中的照片索引（跨页翻页时设置）
        if (pendingPhotoIndexRef.current !== null) {
          const index = pendingPhotoIndexRef.current;
          if (response.data[index]) {
            setSelectedPhoto(response.data[index]);
          }
          pendingPhotoIndexRef.current = null;
        }
      } catch (error) {
        console.error('Error loading photos:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPhotos();
  }, [page]);

  // 键盘事件监听
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedPhoto) return;

      if (e.key === 'ArrowLeft') {
        navigatePhoto(-1);
      } else if (e.key === 'ArrowRight') {
        navigatePhoto(1);
      } else if (e.key === 'Escape') {
        setSelectedPhoto(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhoto, photos, page, hasMore]);

  // 翻页函数
  const navigatePhoto = (direction: number) => {
    if (!selectedPhoto) return;

    const currentIndex = photos.findIndex((photo) => photo.id === selectedPhoto.id);
    let newIndex = currentIndex + direction;

    // 如果需要跨页
    if (newIndex < 0) {
      // 第一张照片，需要加载上一页
      if (page > 1) {
        // 设置待选中索引为上一页的最后一张
        pendingPhotoIndexRef.current = photos.length - 1;
        setPage((p) => p - 1);
      }
      return;
    } else if (newIndex >= photos.length) {
      // 最后一张照片，需要加载下一页
      if (hasMore) {
        // 设置待选中索引为下一页的第一张
        pendingPhotoIndexRef.current = 0;
        setPage((p) => p + 1);
      }
      return;
    }

    // 同一页内翻页
    setSelectedPhoto(photos[newIndex]);
  };

  return (
    <div className="min-h-screen diagonal-gradient">
      <Navigation />
      
      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-neon-cyan neon-text-cyan">相册</span>
            </h1>
            <p className="text-gray-300">用镜头记录生活的美好瞬间</p>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-12">加载中...</div>
          ) : photos.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    onClick={() => setSelectedPhoto(photo)}
                    className="group relative aspect-square overflow-hidden rounded-lg cursor-pointer border-2 border-transparent hover:border-neon-cyan transition-all"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.thumbnail || photo.url}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="text-white font-bold truncate">{photo.title}</h3>
                        {photo.description && (
                          <p className="text-gray-300 text-sm truncate">{photo.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页 */}
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-neon-pink text-black font-bold rounded hover:bg-neon-cyan disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  上一页
                </button>
                <span className="text-gray-300">
                  第 {page} 页（共 {total} 张照片）
                </span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!hasMore}
                  className="px-4 py-2 bg-neon-pink text-black font-bold rounded hover:bg-neon-cyan disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  下一页
                </button>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-400 py-12 border border-dashed border-gray-700 rounded-lg">
              暂无照片
            </div>
          )}
        </div>
      </main>

      {/* 图片查看器 */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          {/* 上一张按钮 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigatePhoto(-1);
            }}
            disabled={page === 1 && photos.findIndex((p) => p.id === selectedPhoto.id) === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-neon-pink/80 text-white text-3xl rounded-full flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110"
          >
            ‹
          </button>

          <div className="max-w-5xl max-h-[90vh] relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedPhoto.url}
              alt={selectedPhoto.title}
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-4 text-center">
              <h2 className="text-2xl font-bold text-neon-cyan mb-2">{selectedPhoto.title}</h2>
              {selectedPhoto.description && (
                <p className="text-gray-300">{selectedPhoto.description}</p>
              )}
              {selectedPhoto.tags && selectedPhoto.tags.length > 0 && (
                <div className="flex justify-center flex-wrap gap-2 mt-4">
                  {selectedPhoto.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 text-sm bg-neon-lime/20 text-neon-lime rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 图片计数 */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/70 text-white rounded-full text-sm">
              {photos.findIndex((p) => p.id === selectedPhoto.id) + 1} / {photos.length}
            </div>

            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute -top-4 -right-4 w-10 h-10 bg-neon-pink text-black font-bold rounded-full hover:bg-neon-cyan transition-colors flex items-center justify-center"
            >
              ×
            </button>
          </div>

          {/* 下一张按钮 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigatePhoto(1);
            }}
            disabled={!hasMore && photos.findIndex((p) => p.id === selectedPhoto.id) === photos.length - 1}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-neon-pink/80 text-white text-3xl rounded-full flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110"
          >
            ›
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
