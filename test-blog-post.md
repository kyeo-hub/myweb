---
title: "Markdown 语法全面测试文档"
date: "2025-12-31"
excerpt: "这是一个全面的 Markdown 语法测试文档，包含了各种常用的 Markdown 元素和格式。"
tags: ["测试", "Markdown", "语法", "示例"]
author: "测试作者"
coverImage: "https://picsum.photos/1200/600?random=test"
slug: "markdown-test"
---

# 一级标题

这是一个全面测试各种 Markdown 语法的文档。 🎉
一段一段

忧伤
## 二级标题

### 三级标题

#### 四级标题

##### 五级标题

###### 六级标题

---

## 文本格式

**这是粗体文本**

*这是斜体文本*

***这是粗斜体文本***

~~这是删除线文本~~

这是`行内代码`示例

## 链接和图片

[这是一个链接](https://example.com)

[带标题的链接](https://picsum.photos/1200/600?random=test "链接标题")


## 列表

### 无序列表

- 项目 1
- 项目 2
  - 嵌套项目 2.1
  - 嵌套项目 2.2
- 项目 3

### 有序列表

1. 第一步
2. 第二步
   1. 子步骤 2.1
   2. 子步骤 2.2
3. 第三步

### 任务列表

- [x] 已完成的任务
- [ ] 未完成的任务
- [x] 另一个已完成的任务

## 代码块

### JavaScript 代码

```javascript
function greet(name) {
  const message = `Hello, ${name}!`;
  console.log(message);
  return message;
}

// 调用函数
greet('World');
```

### Python 代码

```python
def calculate_sum(numbers):
    """计算数字列表的总和"""
    return sum(numbers)

# 使用示例
numbers = [1, 2, 3, 4, 5]
total = calculate_sum(numbers)
print(f"总和是: {total}")
```

### Bash 命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

### CSS 代码

```css
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f5f5f5;
}

.button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
```

## 表格

| 姓名 | 年龄 | 职业 | 城市 |
| ---- | ---- | ---- | ---- |
| 张三 | 25 | 工程师 | 北京 |
| 李四 | 30 | 设计师 | 上海 |
| 王五 | 28 | 产品经理 | 深圳 |

### 复杂表格

| 产品 | 价格 | 库存 | 状态 |
| ---- | ---- | ---- | ---- |
| iPhone 15 | ¥6999 | 50 | 有货 |
| MacBook Pro | ¥14999 | 20 | 紧张 |
| AirPods Pro | ¥1999 | 100 | 充足 |
| iPad Air | ¥4399 | 30 | 有货 |

## 引用

> 这是一段引用文本。
>
> 可以包含多行内容。
>
> > 甚至可以嵌套引用。

## 分隔线

---

***

___

## 转义字符

使用反斜杠转义特殊字符：

\*不是斜体\*
\[不是链接\]
\`不是代码\`

## HTML 元素（如果支持）

<div style="background-color: #f0f0f0; padding: 10px; border-radius: 5px;">
  <p>这是一个 HTML div 元素</p>
</div>

<details>
  <summary>点击展开详情</summary>
  这是隐藏的详细内容
</details>

## 数学公式

行内公式：$E = mc^2$

块级公式：

$$
\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

更多公式示例：

- 求和：$\sum_{i=1}^{n} i = \frac{n(n+1)}{2}$
- 积分：$\int_{0}^{\infty} e^{-x^2} dx = \frac{\sqrt{\pi}}{2}$
- 矩阵：$\begin{pmatrix} a & b \\ c & d \end{pmatrix}$

## 脚注

这是一个脚注引用[^1]和另一个脚注[^2]。

你也可以引用同一个脚注[^1]多次。

[^1]: 这是第一个脚注的内容。脚注可以包含多行文本和[链接](https://example.com)。
[^2]: 这是第二个脚注的内容。

## 高亮文本

这段文字==被高亮显示了==，使用的是 `==文本==` 语法。

## Emoji 😊

支持多种 emoji：

- 表情：:smile: :laughing: :wink: :heart_eyes:
- 手势：:thumbsup: :clap: :wave: :v:
- 动物：:dog: :cat: :bird: :bug:
- 物品：:rocket: :star: :fire: :bomb:
- 符号：:100: :ok: :x: :question:

## 原生 HTML 支持

### Details/Summary 折叠块

<details>
  <summary>点击展开/收起内容</summary>
  这是隐藏的详细内容，可以包含任何内容。

  - 列表项 1
  - 列表项 2
  - 代码块

  ```javascript
  console.log('Hello from details');
  ```

  普通段落文本。
</details>

### 自定义样式 Div

<div style="background: linear-gradient(to right, #ccff0033, #00ffff33); padding: 16px; border-radius: 8px; border: 2px solid #ccff00; margin: 20px 0;">
  <p style="margin: 0; color: #f3f4f6; font-weight: bold;">
    这是一个使用原生 HTML 的自定义样式容器
  </p>
</div>

## React 组件示例

注意：当前使用 `react-markdown` 渲染，**不直接支持**渲染 React 组件。

如果你需要在 Markdown 中使用 React 组件，有两个方案：

### 方案 1: 使用代码块展示

将 React 组件作为代码块展示，用户可以复制使用：

```jsx
import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="counter">
      <h2>计数器组件</h2>
      <p>当前计数: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        增加
      </button>
      <button onClick={() => setCount(count - 1)}>
        减少
      </button>
    </div>
  );
}

export default Counter;
```

**优点：**
- ✅ 兼容性好
- ✅ 可以复制代码
- ✅ 不需要额外配置
- ✅ 支持语法高亮

### 方案 2: 使用 HTML 组件

使用原生 HTML 模拟 React 组件效果：

<div style="background: linear-gradient(135deg, #1f2937 0%, #111827 100%); padding: 24px; border-radius: 12px; border: 2px solid #374151; margin: 20px 0; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);">
  <h3 style="margin: 0 0 12px 0; color: #f3f4f6; font-size: 18px;">交互式计数器</h3>
  <p style="margin: 0 0 16px 0; color: #9ca3af;">当前计数: <strong id="counter-value" style="color: #ccff00;">0</strong></p>
  <div style="display: flex; gap: 8px;">
    <button onclick="updateCounter(1)" style="flex: 1; padding: 8px 16px; background: #ccff00; color: #000; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">增加</button>
    <button onclick="updateCounter(-1)" style="flex: 1; padding: 8px 16px; background: #4b5563; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">减少</button>
  </div>
</div>

<script>
let counterValue = 0;

function updateCounter(delta) {
  counterValue += delta;
  const element = document.getElementById('counter-value');
  if (element) {
    element.textContent = counterValue;
  }
}
</script>

**注意：**
- ⚠️ 使用 JavaScript 需要启用（Next.js 默认不执行内联脚本）
- ⚠️ 不如真正的 React 组件强大
- ⚠️ 可能影响页面性能

### 方案 3: 切换到 MDX（高级）

如果需要真正的 React 组件支持，可以切换到 MDX：

1. 安装依赖：
   ```bash
   npm install @mdx-js/loader @mdx-js/react
   ```

2. 配置 Next.js（`next.config.js`）：
   ```js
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

3. 使用 MDX 组件：
   ```jsx
   import { MDXRemote } from 'next-mdx-remote';

   <MDXRemote
     source={markdown}
     components={{ Counter }}
   />
   ```

**建议：**
- 📝 对于技术博客，使用**方案 1**（代码块）最合适
- 🎨 对于简单的交互效果，可以使用**方案 2**（HTML）
- 🔧 对于复杂的交互需求，考虑**方案 3**（MDX）

## 组合示例

### 示例 1：代码与说明

下面是一个 React 组件示例：

```jsx
import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h1>计数器</h1>
      <p>当前计数: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        增加
      </button>
      <button onClick={() => setCount(count - 1)}>
        减少
      </button>
    </div>
  );
}

export default Counter;
```

**说明：**
- 使用 `useState` hook 管理状态
- 按钮点击时更新计数
- 返回 JSX 渲染 UI

### 示例 2：数据表格

| 指标 | Q1 | Q2 | Q3 | Q4 |
| ---- | -- | -- | -- | -- |
| 营收 | ¥100万 | ¥120万 | ¥150万 | ¥200万 |
| 增长 | - | +20% | +25% | +33% |
| 利润 | ¥20万 | ¥30万 | ¥45万 | ¥60万 |

### 示例 3：步骤说明

#### 完成以下步骤：

1. **准备环境**
   ```bash
   git clone repo
   cd repo
   npm install
   ```

2. **配置变量**
   - 复制 `.env.example` 到 `.env.local`
   - 填写必要的配置信息

3. **启动服务**
   ```bash
   npm run dev
   ```

4. **访问应用**
   打开浏览器访问 `http://localhost:3000`

---

## 总结

这个文档包含了以下 Markdown 元素：

- ✅ 各级标题
- ✅ 文本格式（粗体、斜体、删除线）
- ✅ 链接和图片
- ✅ 无序、有序、任务列表
- ✅ 多种语言的代码块
- ✅ 表格
- ✅ 引用
- ✅ 分隔线
- ✅ 转义字符
- ✅ HTML 元素
- ✅ 数学公式（支持时）
- ✅ 脚注（支持时）
- ✅ 高亮（支持时）
- ✅ Emoji（支持时）

感谢使用这个测试文档！
