/**
 * Notion API 相关类型定义
 */

// Notion 页面类型
export interface NotionPage {
  id: string;
  created_time: string;
  last_edited_time: string;
  archived: boolean;
  properties: Record<string, any>;
  cover?: {
    type: string;
    external?: {
      url: string;
    };
    file?: {
      url: string;
    };
  };
  icon?: {
    type: string;
    external?: {
      url: string;
    };
    emoji?: string;
  };
  parent: {
    type: string;
    page_id?: string;
    database_id?: string;
  };
}

// Notion 数据库类型
export interface NotionDatabase {
  id: string;
  created_time: string;
  last_edited_time: string;
  title: {
    type: string;
    plain_text: string;
  };
  properties: Record<string, any>;
}

// 博客文章属性（根据 Notion 数据库配置）
export interface BlogProperties {
  title: {
    type: string;
    title: {
      plain_text: string;
    };
  };
  slug?: {
    type: string;
    rich_text?: {
      plain_text: string;
    };
  };
  published?: {
    type: string;
    checkbox?: boolean;
  };
  date?: {
    type: string;
    date?: {
      start: string;
    };
  };
  excerpt?: {
    type: string;
    rich_text?: {
      plain_text: string;
    };
  };
  tags?: {
    type: string;
    multi_select?: Array<{
      id: string;
      name: string;
      color: string;
    }>;
  };
  status?: {
    type: string;
    select?: {
      id: string;
      name: string;
      color: string;
    };
  };
}

// 项目属性（根据 Notion 数据库配置）
export interface ProjectProperties {
  name: {
    type: string;
    title: {
      plain_text: string;
    };
  };
  description?: {
    type: string;
    rich_text?: {
      plain_text: string;
    };
  };
  technologies?: {
    type: string;
    multi_select?: Array<{
      id: string;
      name: string;
      color: string;
    }>;
  };
  status?: {
    type: string;
    select?: {
      id: string;
      name: string;
      color: string;
    };
  };
  featured?: {
    type: string;
    checkbox?: boolean;
  };
  links?: {
    type: string;
    url?: string;
  };
  demo?: {
    type: string;
    url?: string;
  };
  docs?: {
    type: string;
    url?: string;
  };
  thumbnail?: {
    type: string;
    url?: string;
  };
}

// 转换后的文章类型
export interface Article {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  blocks?: any[]; // Notion 原始块数据
  tags: string[];
  status?: string;
  coverImage?: string;
}

// 转换后的项目类型
export interface NotionProject {
  id: string;
  name: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  thumbnail?: string;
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
