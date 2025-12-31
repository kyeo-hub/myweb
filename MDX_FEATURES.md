# Markdown 功能增强说明

## 已支持的功能

### ✅ HTML 元素
通过 `rehype-raw` 插件支持原生 HTML。

**使用方法：**
```html
<div style="background: #f0f0f0; padding: 10px;">
  <p>自定义 HTML 内容</p>
</div>
```

**支持的元素：**
- `div`, `span`, `p`, `h1-h6`
- `details`, `summary`（折叠块）
- 其他标准 HTML 元素

**注意：**
- 内联 `<script>` 标签默认不执行（Next.js 安全限制）
- 外部样式和脚本需要通过其他方式引入

---

### ✅ 数学公式
通过 `remark-math` 和 `rehype-katex` 插件支持 LaTeX 数学公式。

**行内公式：** 使用 `$` 包裹
```markdown
行内公式：$E = mc^2$
```

**块级公式：** 使用 `$$` 包裹
```markdown
$$
\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$
```

**常用公式示例：**
- 分数：`\frac{a}{b}`
- 根号：`\sqrt{x}`
- 求和：`\sum_{i=1}^{n} i`
- 积分：`\int_{a}^{b} f(x) dx`
- 矩阵：`\begin{pmatrix} a & b \\ c & d \end{pmatrix}`

**样式：** 使用 KaTeX 的 GitHub Dark 主题

---

### ✅ Emoji
通过 `remark-emoji` 插件支持 emoji 表情符号。

**短代码格式：**
```markdown
:smile: :heart: :rocket: :fire: :100:
```

**显示效果：**
😄 ❤️ 🚀 🔥 💯

**支持的类型：**
- 表情：:smile: :laughing: :wink:
- 手势：:thumbsup: :clap: :wave:
- 动物：:dog: :cat: :bird:
- 物品：:rocket: :star: :fire:
- 符号：:100: :ok: :x: :question:

**参考：** [emoji-cheat-sheet](https://github.com/ikatyang/emoji-cheat-sheet)

---

### ✅ 脚注（Footnotes）
通过 `remark-footnotes` 插件支持脚注和跳转。

**使用方法：**

1. 添加脚注引用：
```markdown
这是一段文字，带有脚注[^1]。
```

2. 定义脚注内容（在文档末尾）：
```markdown
[^1]: 这是脚注的内容，可以包含链接、格式等。
```

**多次引用：**
```markdown
引用脚注[^1]一次，再引用[^1]一次。
```

**示例：**

这是一个脚注引用[^1]。你也可以引用同一个脚注[^1]多次。

脚注支持包含链接[Markdown](https://example.com)和其他格式。

[^1]: 这是第一个脚注。可以包含多行文本和[链接](https://example.com)。
[^2]: 这是第二个脚注。

**功能：**
- ✅ 点击脚注数字跳转到脚注内容
- ✅ 脚注内容包含返回链接（↩）
- ✅ 支持多次引用同一个脚注
- ✅ 支持在脚注中使用格式和链接

---

### ✅ 高亮文本（Mark）
支持 `==文本==` 语法高亮。

**使用方法：**
```markdown
==这段文字被高亮显示了==
```

**显示效果：**
<span style="background: rgba(204, 255, 0, 0.2); color: #ccff00; padding: 2px 6px; border-radius: 4px;">这段文字被高亮显示了</span>

**样式：**
- 背景：neon-lime/20（20% 不透明度）
- 文字：neon-lime
- 内边距：px-1.5 py-0.5
- 圆角：rounded
- 字重：medium

---

### ✅ 代码块复制按钮
所有代码块自动添加复制按钮。

**功能：**
- 📋 一键复制代码内容
- ✅ 复制成功后显示"已复制"提示
- 🏷️ 自动显示语言标签
- 💎 hover 时显示按钮

**使用方法：**
无需特殊配置，所有代码块自动支持：

```javascript
function hello() {
  console.log('Hello World');
}
```

**提示：**
- 按钮在代码块右上角
- 点击后 2 秒恢复原状态
- 支持所有语言的代码块

---

### ✅ 任务列表
通过 `remark-gfm` 插件支持任务列表。

**使用方法：**
```markdown
- [x] 已完成的任务
- [ ] 未完成的任务
```

**显示效果：**
- ✅ 已完成的任务（绿色复选框）
- ⬜ 未完成的任务（空复选框）

**注意：**
- 复选框为只读状态
- 仅用于展示，不支持交互
- 使用 `accent-neon-lime` 样式

---

## React 组件支持

### ⚠️ 当前限制
使用 `react-markdown` **不直接支持**渲染 React 组件。

### 📝 推荐方案：代码块展示

将 React 组件作为代码块展示，用户可以复制使用：

```jsx
import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increase
      </button>
    </div>
  );
}
```

### 🎨 备选方案：HTML 组件

使用原生 HTML 和 JavaScript 模拟组件效果：

```html
<div onclick="alert('Hello!')">
  点击我
</div>
```

**注意：** 内联 `<script>` 标签在 Next.js 中默认不执行。

### 🔧 高级方案：切换到 MDX

如果需要真正的 React 组件支持，可以切换到 MDX：

1. **安装依赖：**
   ```bash
   npm install @mdx-js/loader @mdx-js/react
   ```

2. **配置 Next.js：**
   ```js
   // next.config.js
   module.exports = {
     webpack(config) {
       config.module.rules.push({
         test: /\.mdx?$/,
         use: ['@mdx-js/loader'],
       });
       return config;
     },
   };
   ```

3. **使用 MDX：**
   ```jsx
   import { MDXRemote } from 'next-mdx-remote';

   <MDXRemote
     source={markdown}
     components={{ MyComponent }}
   />
   ```

**选择建议：**
- 技术博客 → 使用代码块展示
- 需要简单交互 → 使用 HTML
- 需要复杂交互 → 切换到 MDX

---

## 插件列表

### Remark 插件（处理 Markdown 语法）
- `remark-gfm` - GitHub Flavored Markdown 支持
- `remark-math` - 数学公式支持
- `remark-emoji` - Emoji 短代码支持
- `remark-footnotes` - 脚注支持

### Rehype 插件（处理 HTML AST）
- `rehype-raw` - 原生 HTML 支持
- `rehype-highlight` - 代码语法高亮
- `rehype-katex` - 数学公式渲染

### 样式
- `highlight.js/styles/github-dark.css` - 代码高亮主题
- `katex/dist/katex.min.css` - 数学公式样式

---

## 配置文件

### 安装的依赖

```json
{
  "dependencies": {
    "react-markdown": "^10.1.0",
    "remark-gfm": "^4.0.1",
    "remark-math": "^6.0.0",
    "remark-emoji": "^4.0.1",
    "remark-footnotes": "^6.0.1",
    "rehype-raw": "^7.0.0",
    "rehype-highlight": "^7.0.2",
    "rehype-katex": "^7.0.0",
    "katex": "^0.16.27"
  }
}
```

### MDXContent 组件配置

```tsx
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkEmoji from 'remark-emoji';
import remarkFootnotes from 'remark-footnotes';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';

<ReactMarkdown
  remarkPlugins={[remarkGfm, remarkMath, remarkEmoji, remarkFootnotes]}
  rehypePlugins={[rehypeRaw, rehypeHighlight, rehypeKatex]}
  components={{
    // 自定义组件...
  }}
>
  {content}
</ReactMarkdown>
```

---

## 测试

### 完整测试文件

项目包含完整的测试文件 `test-blog-post.md`，包含：
- ✅ 各种 Markdown 元素
- ✅ 数学公式示例
- ✅ Emoji 表情
- ✅ 脚注引用
- ✅ 高亮文本
- ✅ HTML 元素
- ✅ React 组件示例

### 上传测试文件

```bash
npm run upload:test
```

### 访问测试页面

```
http://localhost:3000/blog/markdown-test
```

---

## 已知限制

1. **React 组件：** 不直接支持渲染 React 组件
2. **内联脚本：** Next.js 默认不执行内联 `<script>` 标签
3. **自定义样式：** 需要使用 Tailwind CSS 类名
4. **Mermaid 图表：** 需要额外插件 `mermaid`

---

## 后续优化建议

1. **目录自动生成：** 根据标题生成目录
2. **Mermaid 图表支持：** 添加 `rehype-mmermaid` 插件
3. **更多数学功能：** 添加 `katex-auto-render`
4. **代码行号：** 显示代码行号
5. **代码行高亮：** 支持高亮特定行
6. **搜索功能：** 添加全文搜索
7. **评论系统：** 集成评论功能
8. **分享功能：** 添加社交分享按钮
