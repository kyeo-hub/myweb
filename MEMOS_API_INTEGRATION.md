# Memos API 集成说明

本文档详细说明如何将 Memos API 集成到个人网站中。

## API 端点

### 1. 获取 Memos 列表

```
GET /api/v1/memos
```

### 2. 获取单个 Memo

```
GET /api/v1/memos/:id
```

## 认证

Memos API 使用 Bearer Token 认证。你可以在 Memos 账户设置中创建 Access Token。

### 获取 Access Token

1. 登录你的 Memos 实例
2. 进入设置（Settings）→ API（API Keys）
3. 创建新的 Access Token
4. 复制 Token 并配置到环境变量

### 使用 Token

在请求头中包含：

```http
Authorization: Bearer <YOUR_ACCESS_TOKEN>
```

### 环境变量配置

```bash
# Memos 实例地址
NEXT_PUBLIC_MEMOS_API_URL=https://memos.example.com

# 可选：Access Token（如果 Memos 实例需要认证）
MEMOS_ACCESS_TOKEN=your_access_token_here
```

## 查询参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| pageSize | number | 否 | 每页数量，最大 1000，默认 50 |
| pageToken | string | 否 | 分页令牌，从上一页响应中获取 |
| filter | string | 否 | CEL 表达式过滤，例如 `visibility == "PUBLIC"` |
| state | string | 否 | Memo 状态：`STATE_UNSPECIFIED`, `NORMAL`, `ARCHIVED` |
| orderBy | string | 否 | 排序字段，例如 `"display_time desc"` 或 `"pinned desc, display_time desc"` |
| showDeleted | boolean | 否 | 是否显示已删除的 Memo |

### 支持的排序字段

- `pinned` - 置顶
- `display_time` - 显示时间
- `create_time` - 创建时间
- `update_time` - 更新时间
- `name` - 名称

### 过滤表达式示例

```javascript
// 只显示公开的 Memo
filter: 'visibility == "PUBLIC"'

// 显示特定创建者的 Memo
filter: 'creator == "123"'

// 组合过滤
filter: 'visibility == "PUBLIC" && creator == "123"'

// 排除已删除
filter: 'row_status != "ARCHIVED"'
```

## 响应格式

### 成功响应

```json
{
  "memos": [
    {
      "name": "string",
      "state": "NORMAL",
      "creator": "string",
      "createTime": "2019-08-24T14:15:22Z",
      "updateTime": "2019-08-24T14:15:22Z",
      "displayTime": "2019-08-24T14:15:22Z",
      "content": "Memo 内容",
      "visibility": "PUBLIC",
      "tags": ["技术", "开发"],
      "pinned": false,
      "attachments": [
        {
          "id": 1,
          "createTime": "2019-08-24T14:15:22Z",
          "filename": "image.jpg",
          "content": "https://example.com/image.jpg",
          "externalLink": "https://example.com/image.jpg",
          "type": "image/jpeg",
          "size": "123456",
          "memo": "123"
        }
      ],
      "relations": [],
      "reactions": [],
      "property": {
        "hasLink": false,
        "hasTaskList": false,
        "hasCode": false,
        "hasIncompleteTasks": false
      },
      "parent": null,
      "snippet": "string",
      "location": {
        "placeholder": "string",
        "latitude": 0.1,
        "longitude": 0.1
      }
    }
  ],
  "nextPageToken": "token_value_here"
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| name | string | Memo 名称（可选） |
| state | string | 状态：`STATE_UNSPECIFIED`, `NORMAL`, `ARCHIVED` |
| creator | string | 创建者（可能是用户名或 ID） |
| createTime | string | 创建时间（ISO 8601） |
| updateTime | string | 更新时间（ISO 8601） |
| displayTime | string | 显示时间（ISO 8601） |
| content | string | Memo 内容 |
| visibility | string | 可见性：`VISIBILITY_UNSPECIFIED`, `PUBLIC`, `PROTECTED`, `PRIVATE` |
| tags | string[] | 标签数组（直接是字符串，非对象） |
| pinned | boolean | 是否置顶 |
| attachments | object[] | 附件列表 |
| relations | object[] | 关联的 Memo |
| reactions | object[] | 反应/表情 |
| property | object | Memo 属性（是否有链接、任务列表等） |
| parent | string | 父级 Memo ID |
| snippet | string | 片段 |
| location | object | 位置信息（经纬度） |
| nextPageToken | string | 下一页的令牌 |

## 本项目集成

### 配置环境变量

在 `.env.local` 文件中配置：

```bash
# Memos 实例地址
NEXT_PUBLIC_MEMOS_API_URL=https://memos.example.com

# 可选：Access Token
MEMOS_ACCESS_TOKEN=your_access_token_here
```

**注意**：
- 不要在 URL 末尾添加 `/api/v1`
- 可以使用官方实例：https://usememos.com
- 可以使用自建实例或本地实例：http://localhost:9090

### API 客户端使用

在 `lib/api/index.ts` 中已提供完整的 API 客户端：

```typescript
import { memosApi } from '@/lib/api';

// 获取公开的 Memos（按显示时间降序）
const memos = await memosApi.getPublicMemos(10);

// 获取公开的 Memos（带分页）
let pageToken: string | undefined = undefined;
const result = await memosApi.getMemos(10, pageToken);
pageToken = result.nextPageToken;

// 获取指定用户的 Memos
const result = await memosApi.getMemos(
  10,
  undefined,
  123  // creatorId
);

// 获取单个 Memo
const memo = await memosApi.getMemoById(1);

// 获取置顶的 Memo（公开的）
const pinnedMemos = await memosApi.getPinnedMemos(10);
```

### 类型定义

```typescript
interface Memo {
  id: number;
  name?: string;
  content: string;
  createdTs: number; // Unix 时间戳秒（从 createTime 转换）
  updatedTs: number; // Unix 时间戳秒（从 updateTime 转换）
  creatorId: number;
  visibility: 'PUBLIC' | 'PROTECTED' | 'PRIVATE';
  tags: string[];
  resources: MemoResource[]; // 对应 API 中的 attachments
  creatorName: string;
  pinned?: boolean;
  rowStatus?: 'NORMAL' | 'ARCHIVED'; // 对应 API 中的 state
}

interface MemoResource {
  id: number;
  createdTs: number;
  filename: string;
  blob: MemoBlob;
}

interface MemoBlob {
  id: number;
  createdTs: number;
  type: string;
  size: number;
  externalLink: string;
}

// Memos API 原始响应类型
interface MemosAPIResponse {
  memos: Memo[];
  nextPageToken?: string;
}
```

## 使用示例

### 在页面中使用

```typescript
'use client';

import { useEffect, useState } from 'react';
import { memosApi } from '@/lib/api';
import { type Memo } from '@/lib/types';

export default function MemosPage() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMemos() {
      try {
        const memos = await memosApi.getPublicMemos(20);
        setMemos(memos);
      } catch (error) {
        console.error('Error loading memos:', error);
      } finally {
        setLoading(false);
      }
    }
    loadMemos();
  }, []);

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      {memos.map((memo) => (
        <div key={memo.id}>
          <p>{memo.content}</p>
          <div>
            {memo.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
          {memo.resources && memo.resources.length > 0 && (
            <div>
              {memo.resources.map((res) => (
                <img key={res.id} src={res.blob.externalLink} alt={res.filename} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
```

### 实现无限滚动

```typescript
const [memos, setMemos] = useState<Memo[]>([]);
const [pageToken, setPageToken] = useState<string | undefined>();
const [hasMore, setHasMore] = useState(true);

const loadMore = async () => {
  const result = await memosApi.getMemos(20, pageToken);
  setMemos(prev => [...prev, ...result.memos]);
  setPageToken(result.nextPageToken);
  setHasMore(!!result.nextPageToken);
};
```

## 错误处理

当 API 调用失败时，会返回模拟数据，确保开发体验。在生产环境中，你可能需要：

1. 添加重试逻辑
2. 显示错误提示
3. 添加加载状态
4. 实现离线缓存

## 最佳实践

1. **分页策略**：使用 `pageSize` 和 `pageToken` 实现高效的分页
2. **排序优化**：使用 `orderBy` 参数按显示时间或置顶排序
3. **过滤使用**：使用 `filter` 参数过滤特定的 Memo
4. **缓存策略**：使用 Next.js 的缓存功能减少 API 调用
5. **认证管理**：妥善保管 Access Token，使用环境变量存储

## 常见问题

### Q: 为什么获取不到数据？

A: 请检查：
1. Memos 实例地址是否正确
2. Memo 的 visibility 是否为 PUBLIC（如果未配置 Token）
3. Memo 的 state 是否为 NORMAL（而非 ARCHIVED）
4. 是否有网络或 CORS 问题

### Q: 如何只获取公开的 Memo？

A: 使用 `getPublicMemos()` 方法或传递 `state: 'NORMAL'` 参数。

### Q: 如何获取置顶的 Memo？

A: 使用 `getPinnedMemos()` 方法或传递 `orderBy: 'pinned desc, display_time desc'` 参数。

### Q: pageToken 是什么？

A: `pageToken` 是一个不透明令牌，用于获取下一页数据。它比传统的 `page` 数字更高效。

### Q: 过滤表达式如何写？

A: 使用 Google AIP-160 标准。示例：
```javascript
// 等于
visibility == "PUBLIC"

// 包含
content.contains("关键词")

// 组合
visibility == "PUBLIC" && creator == "123"

// 排除
visibility != "PRIVATE"
```

## API 变更

### 旧版本 → 新版本

| 项目 | 旧 API | 新 API |
|------|---------|--------|
| 请求参数 | limit, offset | pageSize, pageToken |
| 状态参数 | rowStatus | state |
| 响应数据 | data | memos |
| 分页 | pagination.total, pagination.page | nextPageToken |
| 附件字段 | resources | attachments |
| 时间字段 | createdTs | createTime, updateTime, displayTime |
| 可见性 | 枚举值 | 枚举值（可能不同） |

### 迁移指南

如果你之前使用了旧版本的 Memos API，需要修改：

1. **参数名称更新**
   ```typescript
   // 旧
   getMemos(limit, offset)
   
   // 新
   getMemos(pageSize, pageToken)
   ```

2. **响应字段更新**
   ```typescript
   // 旧
   data.data
   pagination.total
   
   // 新
   data.memos
   data.nextPageToken
   ```

3. **过滤方式更新**
   ```typescript
   // 旧
   filterByVisibility('PUBLIC')
   filterByRowStatus('NORMAL')
   
   // 新
   filter: 'visibility == "PUBLIC"'
   state: 'NORMAL'
   ```

## 相关链接

- Memos 官网：https://usememos.com/
- API 文档：https://usememos.com/docs/api
- GitHub 仓库：https://github.com/usememos/memos
- CEL 表达式：https://cel.dev/
