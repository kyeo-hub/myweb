# 测试博客文章使用说明

## 文件说明

- `test-blog-post.md` - 完整的 Markdown 测试文件
- `scripts/upload-test-post.js` - 上传脚本
- `scripts/upload-test-post.md` - 本说明文件

## 测试文件包含的内容

### Markdown 语法测试

- ✅ 各级标题（H1-H6）
- ✅ 文本格式（粗体、斜体、删除线、行内代码）
- ✅ 链接和图片
- ✅ 无序列表
- ✅ 有序列表
- ✅ 任务列表
- ✅ 代码块（JavaScript、Python、Bash、CSS）
- ✅ 表格（简单和复杂）
- ✅ 引用（包括嵌套）
- ✅ 分隔线
- ✅ 转义字符
- ✅ HTML 元素（div、details等）
- ✅ 组合示例

### Frontmatter 字段

- `title`: "Markdown 语法全面测试文档"
- `date`: "2025-12-31"
- `excerpt`: "文章摘要"
- `tags`: ["测试", "Markdown", "语法", "示例"]
- `author`: "测试作者"
- `coverImage`: "https://picsum.photos/1200/600?random=test"
- `slug`: "markdown-test"

## 上传方法

### 方法 1: 使用脚本上传（推荐）

```bash
npm run upload:test
```

脚本会：
1. 连接到你的 WebDAV 服务器
2. 检查并创建 `/Blog` 目录
3. 上传测试文件为 `markdown-test.md`
4. 输出访问链接

### 方法 2: 手动上传

1. 复制 `test-blog-post.md` 的内容
2. 登录你的 WebDAV 服务
3. 打开 `/Blog` 目录
4. 创建新文件 `markdown-test.md`
5. 粘贴内容并保存

### 方法 3: 使用 Obsidian

1. 配置 Obsidian 使用 WebDAV 同步
2. 在 Obsidian 中打开 `/Blog` 目录
3. 创建新文件 `markdown-test.md`
4. 粘贴 `test-blog-post.md` 的内容
5. 保存后自动同步到 WebDAV

## 访问测试文章

上传成功后，在浏览器中访问：

```
http://localhost:3000/blog/markdown-test
```

## 验证项目

打开测试文章后，检查以下内容是否正确显示：

1. **标题**: 应该显示 "Markdown 语法全面测试文档"
2. **封面图**: 应该显示随机图片
3. **元数据**: 日期、作者、标签
4. **文本格式**: 粗体、斜体、删除线等
5. **代码块**: 应该有语法高亮（如果配置了）
6. **表格**: 应该格式正确
7. **列表**: 各种列表类型
8. **图片**: 应该显示图片占位符

## 常见问题

### Q: 上传失败？

**A:** 检查 `.env.local` 中的 WebDAV 配置：
```env
WEBDAV_URL=https://file.kyeo.top
WEBDAV_USERNAME=kyeo
WEBDAV_PASSWORD=your_password
WEBDAV_BLOG_PATH=/Blog
```

### Q: 文件上传成功但访问 404？

**A:** 可能的原因：
1. ISR 缓存未刷新，等待最多 1 小时
2. 检查文件名是否正确（`markdown-test.md`）
3. 检查 slug 是否匹配（文件中的 slug 是 `markdown-test`）

### Q: 内容显示不正常？

**A:** 检查：
1. 是否使用了 `react-markdown` 组件
2. 是否配置了必要的插件（如 `remark-gfm`）
3. 查看浏览器控制台是否有错误

## 自定义测试文件

你可以修改 `test-blog-post.md` 来：

1. 添加更多 Markdown 语法测试
2. 测试特定的 MDX 组件
3. 调整 frontmatter 字段
4. 修改图片链接为自己的图片

修改后重新运行上传命令即可。
