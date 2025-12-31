// Blog 文章类型
export interface Post {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string; // Markdown 格式（fallback）
  blocks?: any[]; // Notion API 原始块数据
  recordMap?: any; // react-notion-x 的 recordMap 格式
  tags: string[];
  author?: string;
  coverImage?: string;
  filename?: string; // 原始文件名（用于 WebDAV）
}

// Memos 用户类型
export interface User {
  id?: number;
  name?: string;
  role?: 'ROLE_UNSPECIFIED' | 'HOST' | 'ADMIN' | 'USER';
  username: string;
  email?: string;
  displayName?: string;
  avatarUrl?: string;
  description?: string;
  state?: 'STATE_UNSPECIFIED' | 'ACTIVE' | 'DELETED';
  createTime?: string;
  updateTime?: string;
}

// Memos 说说类型
// 参考 Memos API: https://usememos.com/docs/api
export interface Memo {
  id: number;
  name?: string; // Memo 名称（可选）
  content: string; // Memo 内容
  createdTs: number; // 创建时间（Unix 时间戳秒）
  updatedTs: number; // 更新时间（Unix 时间戳秒）
  creatorId: number; // 创建者 ID
  visibility: 'PRIVATE' | 'PROTECTED' | 'PUBLIC'; // 可见性
  tags: string[]; // 标签列表（Memos API 直接返回字符串数组）
  resources: MemoResource[]; // 附件/资源列表（对应 API 中的 attachments）
  creatorName: string; // 创建者名称（从 creator.nickname 或 creator.username 派生）
  pinned?: boolean; // 是否置顶
  rowStatus?: 'NORMAL' | 'ARCHIVED'; // 状态（对应 API 中的 state）
  user?: User; // 完整的用户信息（可选，用于显示头像等）
}

export interface MemoResource {
  id: number;
  createdTs: number; // 创建时间（Unix 时间戳秒）
  filename: string; // 文件名
  blob: MemoBlob; // 文件内容/链接信息
}

export interface MemoBlob {
  id: number;
  createdTs: number; // 创建时间（Unix 时间戳秒）
  type: string; // MIME 类型，例如 "image/jpeg"
  size: number; // 文件大小（字节）
  externalLink: string; // 外部链接（对应 API 中的 externalLink 或 content）
}

// Memos API 响应类型（原始 API 格式）
export interface MemosAPIResponse {
  memos: Memo[];
  nextPageToken?: string;
}

// Memos API 查询参数类型
export interface MemosQueryParams {
  pageSize?: number; // 每页数量，最大 1000，默认 50
  pageToken?: string; // 分页令牌，用于获取下一页
  filter?: string; // CEL 表达式过滤，例如 'visibility == "PUBLIC"'
  state?: 'STATE_UNSPECIFIED' | 'NORMAL' | 'ARCHIVED'; // Memo 状态
  orderBy?: string; // 排序字段，例如 "display_time desc" 或 "pinned desc, display_time desc"
  showDeleted?: boolean; // 是否显示已删除的 Memo
}

// 相册照片类型
export interface Photo {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
  createdAt: string;
  tags?: string[];
  width?: number | null;
  height?: number | null;
}

// 项目类型
export interface Project {
  id: string;
  name: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  thumbnail?: string;
  screenshots?: string[];
  links: {
    demo?: string;
    github?: string;
    docs?: string;
  };
  status: 'active' | 'maintenance' | 'archived';
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

// API 响应类型
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore?: boolean;
}
