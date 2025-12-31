import type { Memo, Photo, Post, Project, PaginatedResponse, User } from '@/lib/types';
import { cacheService, cacheKeys } from '@/lib/cache';
import { useQuery } from '@tanstack/react-query';

/**
 * 处理相对路径，拼接完整的 URL
 * 如果已经是完整的 URL，直接返回
 * 否则拼接 baseUrl
 */
function resolveUrl(url: string | null | undefined, baseUrl: string): string | null {
  if (!url) return null;
  
  // 如果已经是完整的 URL（http:// 或 https://），直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // 如果是相对路径，拼接 baseUrl
  // 移除 baseUrl 末尾的斜杠（如果有）
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  // 移除 url 开头的斜杠（如果有）
  const cleanUrl = url.replace(/^\//, '');
  
  return `${cleanBaseUrl}/${cleanUrl}`;
}

// 基础 API 配置
const API_CONFIG = {
  memos: {
    // Memos API 地址，例如: https://memos.example.com
    // 注意：不要在末尾加 /api/v1，会在请求中自动添加
    baseUrl: process.env.NEXT_PUBLIC_MEMOS_API_URL || 'https://your-memos-instance.com',
    // 可选：Bearer Token 认证（如果需要）
    accessToken: process.env.MEMOS_ACCESS_TOKEN,
  },
  gallery: {
    baseUrl: process.env.NEXT_PUBLIC_GALLERY_API_URL || 'http://120.48.19.58:3000',
  },
};

/**
 * Memos API 客户端
 * 参考: https://usememos.com/docs/api
 */
export const memosApi = {
  /**
   * 获取 Memos 列表
   * @param pageSize 返回数量 (默认: 10, 最大 1000)
   * @param pageToken 分页令牌，用于获取下一页
   * @param creatorId 创建者 ID
   * @param visibility 可见性 (PUBLIC | PROTECTED | PRIVATE)
   * @param state 状态 (NORMAL | ARCHIVED)
   * @param orderBy 排序字段，例如: "display_time desc" 或 "pinned desc, display_time desc"
   */
  async getMemos(
    pageSize = 10,
    pageToken?: string,
    creatorId?: number,
    visibility?: 'PUBLIC' | 'PROTECTED' | 'PRIVATE',
    state?: 'STATE_UNSPECIFIED' | 'NORMAL' | 'ARCHIVED',
    orderBy?: string
  ): Promise<{ memos: Memo[]; nextPageToken?: string }> {
    try {
      const params = new URLSearchParams({
        pageSize: Math.min(pageSize, 1000).toString(),
      });

      if (pageToken) {
        params.append('pageToken', pageToken);
      }

      if (creatorId) {
        params.append('filter', `creator == ${creatorId}`);
      }

      if (visibility && visibility !== 'PUBLIC') {
        params.append('filter', `visibility == "${visibility}"`);
      }

      if (state && state !== 'STATE_UNSPECIFIED') {
        params.append('state', state);
      }

      if (orderBy) {
        params.append('orderBy', orderBy);
      }

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // 添加认证头（如果配置了 Token）
      if (API_CONFIG.memos.accessToken) {
        headers['Authorization'] = `Bearer ${API_CONFIG.memos.accessToken}`;
      }

      const response = await fetch(
        `${API_CONFIG.memos.baseUrl}/api/v1/memos?${params.toString()}`,
        {
          cache: 'no-store',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch memos: ${response.statusText}`);
      }

      const result = await response.json();
      // Memos API 返回格式: { memos: [...], nextPageToken: "..." }
      return {
        memos: transformMemosResponse(result.memos || []),
        nextPageToken: result.nextPageToken,
      };
    } catch (error) {
      console.error('Error fetching memos:', error);
      // 返回模拟数据用于开发
      return {
        memos: getMockMemos(pageSize),
        nextPageToken: undefined,
      };
    }
  },

  /**
   * 获取单个 Memo
   * @param id Memo ID
   */
  async getMemoById(id: number): Promise<Memo> {
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // 添加认证头（如果配置了 Token）
      if (API_CONFIG.memos.accessToken) {
        headers['Authorization'] = `Bearer ${API_CONFIG.memos.accessToken}`;
      }

      const response = await fetch(
        `${API_CONFIG.memos.baseUrl}/api/v1/memos/${id}`,
        {
          cache: 'no-store',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch memo: ${response.statusText}`);
      }

      const result = await response.json();
      return transformMemoResponse(result);
    } catch (error) {
      console.error('Error fetching memo:', error);
      throw error;
    }
  },

  /**
   * 获取公开的 Memos（按显示时间降序排序）
   */
  async getPublicMemos(pageSize = 10, pageToken?: string): Promise<Memo[]> {
    const result = await this.getMemos(
      pageSize,
      pageToken,
      undefined,
      undefined,
      'NORMAL',
      'display_time desc'
    );
    return result.memos;
  },

  /**
   * 获取置顶的 Memos（公开的）
   */
  async getPinnedMemos(pageSize = 10, pageToken?: string): Promise<Memo[]> {
    const result = await this.getMemos(
      pageSize,
      pageToken,
      undefined,
      'PUBLIC',
      'NORMAL',
      'pinned desc, display_time desc'
    );
    return result.memos;
  },

  /**
   * 获取用户信息
   * @param user 用户 ID 或用户名
   */
  async getUser(user: string | number): Promise<User> {
    const cacheKey = cacheKeys.user(user);

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        try {
          const headers: HeadersInit = {
            'Content-Type': 'application/json',
          };

          // 添加认证头（如果配置了 Token）
          if (API_CONFIG.memos.accessToken) {
            headers['Authorization'] = `Bearer ${API_CONFIG.memos.accessToken}`;
          }

          console.log(`[API] Fetching user: ${user} from ${API_CONFIG.memos.baseUrl}/api/v1/users/${user}`);

          const response = await fetch(
            `${API_CONFIG.memos.baseUrl}/api/v1/users/${user}`,
            {
              cache: 'no-store',
              headers,
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to fetch user: ${response.statusText}`);
          }

          const userData = await response.json();
          console.log(`[API] User data received:`, userData);
          
          // 处理 avatarUrl：如果是相对路径，拼接完整的 URL
          const resolvedAvatarUrl = resolveUrl(userData.avatarUrl, API_CONFIG.memos.baseUrl);
          if (resolvedAvatarUrl) {
            console.log(`[API] Resolved avatar URL: ${userData.avatarUrl} -> ${resolvedAvatarUrl}`);
          }
          
          return {
            ...userData,
            avatarUrl: resolvedAvatarUrl,
          };
        } catch (error) {
          console.error('Error fetching user:', error);
          throw error;
        }
      },
      10 * 60 * 1000 // 10分钟缓存
    );
  },

  /**
   * 获取带有用户信息的 Memos（优化版）
   * 自动获取每个 memo 的用户信息
   */
  async getMemosWithUsers(
    pageSize = 10,
    pageToken?: string,
    creatorId?: number,
    visibility?: 'PUBLIC' | 'PROTECTED' | 'PRIVATE',
    state?: 'STATE_UNSPECIFIED' | 'NORMAL' | 'ARCHIVED',
    orderBy?: string
  ): Promise<{ memos: Memo[]; users: Map<number, User>; nextPageToken?: string }> {
    console.log(`[API] getMemosWithUsers called with pageSize=${pageSize}`);
    const result = await this.getMemos(
      pageSize,
      pageToken,
      creatorId,
      visibility,
      state,
      orderBy
    );

    console.log(`[API] Received ${result.memos.length} memos`);

    // 打印每个 memo 的原始 creator 字段，用于调试
    if (result.memos.length > 0) {
      const sampleMemo = result.memos[0];
      console.log(`[API] Sample memo:`, {
        id: sampleMemo.id,
        creatorId: sampleMemo.creatorId,
        creatorName: sampleMemo.creatorName,
      });
    }

    // 收集所有唯一的用户 ID
    const userIds = new Set<number>();
    result.memos.forEach((memo) => {
      if (memo.creatorId) {
        userIds.add(memo.creatorId);
      }
    });

    console.log(`[API] Found ${userIds.size} unique users: ${Array.from(userIds)}`);

    // 获取所有用户信息（带缓存，避免重复请求）
    const users = new Map<number, User>();
    await Promise.all(
      Array.from(userIds).map(async (userId) => {
        try {
          const user = await this.getUser(userId);
          users.set(userId, user);
          console.log(`[API] User ${userId} loaded:`, user.displayName || user.username, user.avatarUrl ? '(has avatar)' : '(no avatar)');
        } catch (error) {
          console.error(`Error fetching user ${userId}:`, error);
        }
      })
    );

    return {
      memos: result.memos,
      users,
      nextPageToken: result.nextPageToken,
    };
  },
};

/**
 * 相册 API 客户端
 * 实际返回格式: { photos: [...], total: 162, page: 1, hasMore: true }
 * 使用 Next.js API 路由代理，避免 CORS 问题
 */
export const galleryApi = {
  async getPhotos(page = 1, limit = 20): Promise<PaginatedResponse<Photo>> {
    try {
      // 使用内部代理路由，避免浏览器端的 CORS 问题
      const response = await fetch(
        `/api/proxy-gallery?page=${page}&limit=${limit}`,
        {
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch photos: ${response.statusText}`);
      }

      const result = await response.json();
      // 相册 API 返回格式: { photos: [...], total: 162, page: 1, hasMore: true }
      return transformGalleryResponse(result, limit);
    } catch (error) {
      console.error('Error fetching photos:', error);
      // 返回模拟数据用于开发
      return getMockPhotos(page, limit);
    }
  },
};

/**
 * 项目 API 客户端
 */
export const projectsApi = {
  async getProjects(): Promise<Project[]> {
    try {
      const response = await fetch('/api/projects', {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching projects:', error);
      return getMockProjects();
    }
  },

  async getFeaturedProjects(): Promise<Project[]> {
    const projects = await this.getProjects();
    return projects.filter(p => p.featured);
  },
};

/**
 * Blog API 客户端
 */
export const blogApi = {
  async getPosts(): Promise<Post[]> {
    try {
      const response = await fetch('/api/posts', {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch posts: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching posts:', error);
      return getMockPosts();
    }
  },

  async getPostBySlug(slug: string): Promise<Post | null> {
    try {
      const response = await fetch(`/api/posts/${slug}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch post: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching post:', error);
      return null;
    }
  },
};

/**
 * Blog API Hooks（使用 React Query）
 * 提供自动缓存、请求去重等功能
 */
export const useBlogPosts = () => {
  return useQuery({
    queryKey: ['blog-posts'],
    queryFn: () => blogApi.getPosts(),
  });
};

export const useBlogPost = (slug: string) => {
  return useQuery({
    queryKey: ['blog-post', slug],
    queryFn: () => blogApi.getPostBySlug(slug),
    enabled: !!slug,
  });
};

// ===== Memos 响应转换函数 =====

/**
 * 转换单个 Memo 响应数据
 * Memos API 响应格式参考: https://usememos.com/docs/api
 */
function transformMemoResponse(memo: any): Memo {
  // 解析 creator 字段，格式可能是 "users/1" 或 { id: 1 }
  let creatorId = 0;
  let creatorName = 'Unknown';

  if (typeof memo.creator === 'string') {
    // 格式: "users/1" -> 提取数字 1
    const match = memo.creator.match(/users\/(\d+)/);
    if (match) {
      creatorId = parseInt(match[1]);
    } else {
      // 如果格式不是 "users/X"，尝试直接解析为数字
      creatorId = parseInt(memo.creator) || 0;
    }
    creatorName = memo.creator; // 如果只是字符串，暂时使用字符串作为名称
  } else if (typeof memo.creator === 'object' && memo.creator !== null) {
    // 格式: { id: 1, username: "xxx", ... }
    creatorId = memo.creator.id || 0;
    creatorName = memo.creator.nickname || memo.creator.username || 'Unknown';
  }

  return {
    id: memo.id,
    content: memo.content || '',
    createdTs: new Date(memo.createTime || memo.displayTime || Date.now()).getTime() / 1000,
    updatedTs: new Date(memo.updateTime || memo.displayTime || Date.now()).getTime() / 1000,
    creatorId,
    visibility: mapVisibilityValue(memo.visibility),
    tags: memo.tags || [],
    resources: (memo.attachments || []).map((attachment: any) => {
      const externalLink = attachment.externalLink || attachment.content || '';
      const resolvedLink = resolveUrl(externalLink, API_CONFIG.memos.baseUrl);
      return {
        id: attachment.id,
        createdTs: new Date(attachment.createTime || Date.now()).getTime() / 1000,
        filename: attachment.filename || attachment.name || '',
        blob: {
          id: attachment.id,
          createdTs: new Date(attachment.createTime || Date.now()).getTime() / 1000,
          type: attachment.type || 'image/jpeg',
          size: typeof attachment.size === 'string' ? parseInt(attachment.size) : (attachment.size || 0),
          externalLink: resolvedLink || externalLink, // 如果解析失败，使用原始链接
        },
      };
    }),
    creatorName,
    pinned: memo.pinned || false,
    rowStatus: mapStateValue(memo.state),
  };
}

/**
 * 转换 Memos 列表响应数据
 */
function transformMemosResponse(memos: any[]): Memo[] {
  return memos.map((memo) => transformMemoResponse(memo));
}

/**
 * 映射 visibility 枚举值
 * Memos API: VISIBILITY_UNSPECIFIED, PUBLIC, PRIVATE, PROTECTED
 * 内部使用: PUBLIC, PROTECTED, PRIVATE
 */
function mapVisibilityValue(visibility: string): 'PUBLIC' | 'PROTECTED' | 'PRIVATE' {
  switch (visibility) {
    case 'PUBLIC':
      return 'PUBLIC';
    case 'PROTECTED':
      return 'PROTECTED';
    case 'PRIVATE':
      return 'PRIVATE';
    case 'VISIBILITY_UNSPECIFIED':
    default:
      return 'PUBLIC';
  }
}

/**
 * 映射 state 枚举值
 * Memos API: STATE_UNSPECIFIED, NORMAL, ARCHIVED
 * 内部使用: NORMAL, ARCHIVED
 */
function mapStateValue(state: string): 'NORMAL' | 'ARCHIVED' {
  switch (state) {
    case 'NORMAL':
      return 'NORMAL';
    case 'ARCHIVED':
      return 'ARCHIVED';
    case 'STATE_UNSPECIFIED':
    default:
      return 'NORMAL';
  }
}

// ===== 相册 API 响应转换函数 =====

/**
 * 转换相册 API 响应数据
 * 实际格式: { photos: [...], total: 162, page: 1, hasMore: true }
 * 目标格式: { data: [...], total: 162, page: 1, limit: 20, totalPages: 8 }
 */
function transformGalleryResponse(result: any, limit: number): PaginatedResponse<Photo> {
  const photos = result.photos || [];
  const total = result.total || 0;
  const page = result.page || 1;
  const hasMore = result.hasMore || false;
  
  // 计算总页数
  const totalPages = Math.ceil(total / limit);

  return {
    data: photos.map((photo: any) => ({
      id: photo.id,
      title: photo.title || '未命名照片',
      url: photo.url,
      thumbnail: photo.thumbnail || photo.url, // 如果没有缩略图，使用原图
      description: photo.description,
      createdAt: photo.createdAt || new Date().toISOString(),
      tags: photo.tags || [],
      width: photo.width,
      height: photo.height,
    })),
    total,
    page,
    limit,
    totalPages,
    hasMore,
  };
}

// ===== 模拟数据 =====

function getMockMemos(limit: number): Memo[] {
  const mockMemos: Memo[] = [
    {
      id: 1,
      content: '今天开始构建新的个人网站，使用 Next.js 和 Tailwind CSS。配色方案选择了反主流的霓虹配色风格！',
      createdTs: Date.now() - 86400000,
      updatedTs: Date.now() - 86400000,
      creatorId: 1,
      visibility: 'PUBLIC',
      tags: ['技术', '开发'],
      resources: [],
      creatorName: '我',
    },
    {
      id: 2,
      content: '研究了一下 Memos API，文档很清晰。接下来需要对接说说到个人主页。',
      createdTs: Date.now() - 172800000,
      updatedTs: Date.now() - 172800000,
      creatorId: 1,
      visibility: 'PUBLIC',
      tags: ['Memos', 'API'],
      resources: [],
      creatorName: '我',
    },
    {
      id: 3,
      content: '相册 API 已经准备好了，自建的 REST API 返回 JSON 格式数据。',
      createdTs: Date.now() - 259200000,
      updatedTs: Date.now() - 259200000,
      creatorId: 1,
      visibility: 'PUBLIC',
      tags: ['API', '相册'],
      resources: [],
      creatorName: '我',
    },
  ];
  return mockMemos.slice(0, limit);
}

function getMockPhotos(page: number, limit: number): PaginatedResponse<Photo> {
  const mockPhotos: Photo[] = [
    {
      id: '1',
      title: '日落风景',
      url: 'https://picsum.photos/800/600?random=1',
      thumbnail: 'https://picsum.photos/300/200?random=1',
      description: '美丽的日落',
      createdAt: new Date().toISOString(),
      tags: ['风景', '日落'],
      width: 800,
      height: 600,
    },
    {
      id: '2',
      title: '城市夜景',
      url: 'https://picsum.photos/800/600?random=2',
      thumbnail: 'https://picsum.photos/300/200?random=2',
      description: '城市夜晚的灯光',
      createdAt: new Date().toISOString(),
      tags: ['城市', '夜景'],
      width: 800,
      height: 600,
    },
    {
      id: '3',
      title: '山川河流',
      url: 'https://picsum.photos/800/600?random=3',
      thumbnail: 'https://picsum.photos/300/200?random=3',
      description: '壮观的自然景观',
      createdAt: new Date().toISOString(),
      tags: ['自然', '山川'],
      width: 800,
      height: 600,
    },
  ];
  return {
    data: mockPhotos,
    total: mockPhotos.length,
    page,
    limit,
    totalPages: 1,
    hasMore: false,
  };
}

function getMockProjects(): Project[] {
  return [
    {
      id: '1',
      name: '个人博客系统',
      description: '基于 Next.js 构建的现代化博客系统',
      longDescription: '一个功能完整的个人博客系统，支持 Markdown 写作、标签分类、评论等功能。',
      technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'MDX'],
      thumbnail: 'https://picsum.photos/600/400?random=4',
      links: {
        github: 'https://github.com/example/blog',
        demo: 'https://demo.blog.com',
      },
      status: 'active',
      featured: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'API 网关服务',
      description: '高性能的微服务 API 网关',
      longDescription: '支持负载均衡、限流、认证等多种功能的 API 网关服务。',
      technologies: ['Go', 'Redis', 'PostgreSQL'],
      thumbnail: 'https://picsum.photos/600/400?random=5',
      links: {
        github: 'https://github.com/example/gateway',
        docs: 'https://docs.gateway.com',
      },
      status: 'active',
      featured: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      name: '相册管理系统',
      description: '现代化的图片管理和展示平台',
      longDescription: '支持图片上传、分类、搜索、分享等功能。',
      technologies: ['React', 'Node.js', 'MongoDB', 'AWS S3'],
      thumbnail: 'https://picsum.photos/600/400?random=6',
      links: {
        github: 'https://github.com/example/gallery',
      },
      status: 'active',
      featured: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

function getMockPosts(): Post[] {
  return [
    {
      id: '1',
      slug: 'hello-world',
      title: 'Hello World',
      date: '2024-12-25',
      excerpt: '欢迎来到我的个人博客！这是第一篇文章。',
      content: '# Hello World\n\n欢迎来到我的个人博客！\n\n这是第一篇文章，介绍了博客的建立过程。',
      tags: ['介绍', '开始'],
      author: '我',
      coverImage: 'https://picsum.photos/1200/600?random=7',
    },
    {
      id: '2',
      slug: 'nextjs-tutorial',
      title: 'Next.js 入门指南',
      date: '2024-12-20',
      excerpt: '学习 Next.js 框架的基础知识和最佳实践。',
      content: '# Next.js 入门指南\n\n本文将介绍 Next.js 的基础知识...',
      tags: ['Next.js', '教程', '前端'],
      author: '我',
      coverImage: 'https://picsum.photos/1200/600?random=8',
    },
  ];
}
