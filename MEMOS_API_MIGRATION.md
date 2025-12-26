# Memos API 迁移指南

本文档帮助从旧版本的 Memos API 迁移到新的 API v1 标准。

## 快速参考

### 关键变更

| 项目 | 旧 API | 新 API | 说明 |
|------|---------|--------|------|
| **列表参数** | `limit` | `pageSize` | 每页数量（最大 1000） |
| **分页参数** | `offset` | `pageToken` | 分页令牌（不透明字符串） |
| **状态参数** | `rowStatus` | `state` | Memo 状态 |
| **响应数据** | `data` | `memos` | Memos 数组 |
| **分页信息** | `pagination` | `nextPageToken` | 下一页令牌 |
| **时间字段** | `createdTs` | `createTime` | 创建时间（ISO 8601） |
| **时间字段** | `updatedTs` | `updateTime` | 更新时间（ISO 8601） |
| **新增字段** | - | `displayTime` | 显示时间 |
| **附件字段** | `resources` | `attachments` | 附件列表 |
| **标签格式** | 对象数组 | 字符串数组 | 直接返回字符串 |

## 代码迁移

### 1. API 调用更新

#### 旧版本

```typescript
const memos = await memosApi.getMemos(10, 0, undefined, 'PUBLIC', 'NORMAL');
```

#### 新版本

```typescript
const result = await memosApi.getPublicMemos(10);
const memos = result.memos;
```

### 2. 分页逻辑更新

#### 旧版本

```typescript
const [page, setPage] = useState(1);
const [offset, setOffset] = useState(0);

const loadMemos = async () => {
  const result = await memosApi.getMemos(10, offset);
  setMemos(result.data);
};

const nextPage = () => {
  setOffset(prev => prev + 10);
  setPage(prev => prev + 1);
};
```

#### 新版本

```typescript
const [memos, setMemos] = useState<Memo[]>([]);
const [pageToken, setPageToken] = useState<string | undefined>();

const loadMemos = async () => {
  const result = await memosApi.getPublicMemos(10, pageToken);
  setMemos(prev => [...prev, ...result.memos]);
  setPageToken(result.nextPageToken);
};

const loadMore = async () => {
  if (!pageToken) return; // 没有更多数据
  const result = await memosApi.getPublicMemos(20, pageToken);
  setMemos(prev => [...prev, ...result.memos]);
  setPageToken(result.nextPageToken);
};
```

### 3. 时间字段更新

#### 旧版本

```typescript
const createdDate = new Date(memo.createdTs * 1000);
const updatedDate = new Date(memo.updatedTs * 1000);
```

#### 新版本

```typescript
// API 返回 ISO 8601 字符串，自动转换为 Unix 时间戳秒
const createdDate = new Date(memo.createdTs * 1000);
const updatedDate = new Date(memo.updatedTs * 1000);
```

注意：内部存储仍然是 Unix 时间戳秒，保持与项目其他部分一致。

### 4. 过滤逻辑更新

#### 旧版本

```typescript
const publicMemos = memos.filter(m => m.visibility === 'PUBLIC');
const normalMemos = memos.filter(m => m.rowStatus === 'NORMAL');
```

#### 新版本

```typescript
// 已在 API 调用时过滤
const publicMemos = await memosApi.getPublicMemos(); // 自动过滤
```

### 5. 附件访问更新

#### 旧版本

```typescript
memo.resources.map(res => (
  <img src={res.blob.externalLink} alt={res.filename} />
))
```

#### 新版本

```typescript
memo.resources.map(res => (
  <img src={res.blob.externalLink} alt={res.filename} />
))
```

字段名称保持不变，但数据来源从 API 的 `attachments` 字段。

## 认证迁移

### 无认证 → 需要认证

如果你的 Memos 实例需要认证，你需要：

1. 在 Memos 设置中创建 Access Token
2. 配置环境变量：

```bash
# .env.local
MEMOS_ACCESS_TOKEN=your_token_here
```

3. API 客户端会自动添加认证头

### 公开实例（无需认证）

```bash
# .env.local
NEXT_PUBLIC_MEMOS_API_URL=https://usememos.com
```

## 测试验证

### 1. 测试 API 连接

访问 `/api/test-memos` 端点，检查响应格式：

**预期响应（新 API）**：
```json
{
  "success": true,
  "data": {
    "memos": [...],
    "nextPageToken": "..."
  }
}
```

### 2. 检查前端控制台

确保没有错误，数据正常显示。

### 3. 验证分页

点击"加载更多"按钮，检查：
- 是否正确传递 `pageToken`
- 是否追加新数据到列表
- 是否正确更新 `hasMore` 状态

## 常见问题

### Q: 为什么我的数据变少了？

A: 检查：
1. 是否过滤了不同的状态（`state: 'NORMAL'` vs `rowStatus: 'NORMAL'`）
2. 是否使用了不同的可见性过滤
3. 检查 `pageSize` 限制（可能默认值变了）

### Q: 分页不工作了？

A: 确保使用 `nextPageToken` 而非 `page`/`offset`：

```typescript
// 错误
setPage(prev => prev + 1);
const result = await memosApi.getMemos(10, (page - 1) * 10);

// 正确
const result = await memosApi.getPublicMemos(10, pageToken);
setPageToken(result.nextPageToken);
```

### Q: 时间显示不正确？

A: 检查字段映射：

```typescript
// 旧 API 返回 createdTs（Unix 秒）
const date = new Date(memo.createdTs * 1000);

// 新 API 返回 createTime（ISO 8601）
// 但我们已自动转换为 Unix 秒
const date = new Date(memo.createdTs * 1000); // 内部使用方式相同
```

### Q: 标签不显示了？

A: 检查数据结构：

```typescript
// 旧 API
memo.tags.map(tag => tag.name)

// 新 API
memo.tags.map(tag => tag) // 直接是字符串
```

## 向后兼容性

为了平滑迁移，我们保留了内部类型：

```typescript
interface Memo {
  createdTs: number; // 保持与项目其他部分一致
  updatedTs: number;
  // ...
}
```

API 响应被转换为项目使用的格式，因此前端代码无需大幅修改。

## 新功能使用

### 1. 置顶功能

```typescript
const pinnedMemos = await memosApi.getPinnedMemos(10);
```

### 2. 高级排序

```typescript
// 按置顶和显示时间降序
const result = await memosApi.getMemos(
  10,
  undefined,
  undefined,
  undefined,
  'NORMAL',
  'pinned desc, display_time desc'
);
```

### 3. CEL 表达式过滤

```typescript
const result = await memosApi.getMemos(
  10,
  undefined,
  123, // creatorId
  undefined,
  undefined,
  'NORMAL',
  undefined // 使用 filter 参数实现复杂过滤
);
```

## 检查清单

迁移完成后，请确认：

- [ ] API 调用使用新方法
- [ ] 响应字段正确映射
- [ ] 分页使用 `pageToken`
- [ ] 时间显示正确
- [ ] 标签显示正常
- [ ] 附件/图片显示正常
- [ ] 过滤功能正常工作
- [ ] 认证（如果需要）配置完成
- [ ] 测试 API 连接成功
- [ ] 文档已更新

## 回滚方案

如果新 API 有问题，可以临时回滚到旧版本：

1. 使用 Git 回滚代码
2. 或手动修改回旧参数名

## 相关资源

- Memos API 文档：https://usememos.com/docs/api
- 迁移指南：本文档
- API 变更列表：见 CHANGELOG.md
