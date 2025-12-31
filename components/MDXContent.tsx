'use client';

import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkEmoji from 'remark-emoji';
import remarkFootnotes from 'remark-footnotes';
import remarkBreaks from 'remark-breaks';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import { visit } from 'unist-util-visit';
import type { Plugin } from 'unified';
import type { Root, Text, HTML } from 'mdast';
import 'highlight.js/styles/github-dark.css';
import 'katex/dist/katex.min.css';

// 追踪每个脚注的引用次数
const footnoteRefCounts = new Map<string, number>();

/**
 * 处理 HTML button 元素的 onclick 属性
 * 将字符串转换为函数（仅用于演示，实际中 Next.js 不支持内联脚本）
 */
function HTMLButton({ children, onClick, ...props }: any) {
  // 忽略 onclick 属性，因为 Next.js 不支持内联脚本
  return (
    <button {...props}>
      {children}
    </button>
  );
}

interface MDXContentProps {
  content: string;
}

/**
 * 自定义 remark 插件：支持 ==高亮== 语法
 */
const remarkHighlightSyntax: Plugin<[], Root> = () => {
  return (tree) => {
    visit(tree, 'text', (node: Text, index, parent) => {
      if (!parent || index === undefined) return;

      const text = node.value;
      const highlightRegex = /==([^=]+)==/g;

      // 检查是否包含高亮语法
      if (!highlightRegex.test(text)) return;

      // 重置正则表达式的 lastIndex
      highlightRegex.lastIndex = 0;

      const parts: (Text | HTML)[] = [];
      let lastIndex = 0;
      let match;

      while ((match = highlightRegex.exec(text)) !== null) {
        // 添加高亮前的文本
        if (match.index > lastIndex) {
          parts.push({
            type: 'text',
            value: text.slice(lastIndex, match.index),
          } as Text);
        }

        // 添加高亮文本
        parts.push({
          type: 'html',
          value: `<mark>${match[1]}</mark>`,
        } as HTML);

        lastIndex = match.index + match[0].length;
      }

      // 添加剩余的文本
      if (lastIndex < text.length) {
        parts.push({
          type: 'text',
          value: text.slice(lastIndex),
        } as Text);
      }

      // 替换原始节点
      parent.children.splice(index, 1, ...parts);
    });
  };
};

/**
 * 代码块组件，带复制按钮（苹果风格）
 */
function CodeBlock({ children, language }: any) {
  const [copied, setCopied] = useState(false);

  // 递归提取纯文本代码（用于复制）
  const extractText = (node: any): string => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (node?.props?.children) return extractText(node.props.children);
    return '';
  };

  const codeString = extractText(children);

  // 递归查找 code 元素并提取语言
  const findLanguage = (node: any): string | null => {
    if (React.isValidElement(node) && node.type === 'code') {
      const className = node.props?.className || '';
      return className.replace('language-', '').replace('hljs', '').trim() || null;
    }
    if (Array.isArray(node)) {
      for (const child of node) {
        const result = findLanguage(child);
        if (result) return result;
      }
    }
    if (node?.props?.children) return findLanguage(node.props.children);
    return null;
  };

  const detectedLanguage = findLanguage(children) || language;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="my-6 relative group">
      {/* 苹果风格的代码框容器 */}
      <div
        className="rounded-xl overflow-hidden border border-gray-600/30 shadow-2xl backdrop-blur-sm"
        style={{
          background: 'linear-gradient(145deg, rgba(30, 30, 30, 0.95) 0%, rgba(20, 20, 20, 0.98) 100%)',
        }}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700/40 bg-black/20">
          {/* 窗口控制按钮 */}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#FF5F57] shadow-lg shadow-[#FF5F57]/40" />
            <div className="w-3 h-3 rounded-full bg-[#FEBC2E] shadow-lg shadow-[#FEBC2E]/40" />
            <div className="w-3 h-3 rounded-full bg-[#28C840] shadow-lg shadow-[#28C840]/40" />
          </div>
          {/* 语言标签 */}
          {detectedLanguage && detectedLanguage !== 'text' && (
            <div className="text-xs text-gray-400 font-medium tracking-wide uppercase">
              {detectedLanguage}
            </div>
          )}
          {/* 复制按钮 */}
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200 backdrop-blur-sm"
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5 text-[#28C840]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>已复制</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                <span>复制</span>
              </>
            )}
          </button>
        </div>
        {/* 代码内容区域 */}
        <div
          className="p-5 overflow-x-auto"
          style={{
            whiteSpace: 'pre',
            fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'Courier New', monospace",
            fontSize: '0.9em',
            lineHeight: '1.7',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * 使用 react-markdown 渲染 Markdown 内容
 * 提供美观的排版和样式
 * 支持：HTML、数学公式、emoji、脚注、高亮等
 */
export function MDXContent({ content }: MDXContentProps) {
  console.log('[MDXContent] Rendering Markdown content, length:', content.length);

  // 每次渲染新内容时重置脚注引用计数
  React.useEffect(() => {
    footnoteRefCounts.clear();
  }, [content]);

  if (!content) {
    return <div className="text-gray-400 text-center py-8">暂无内容</div>;
  }

  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkBreaks, remarkGfm, remarkMath, remarkEmoji, remarkFootnotes, remarkHighlightSyntax]}
        rehypePlugins={[rehypeRaw, rehypeHighlight, rehypeKatex]}
        components={{
          button: HTMLButton,
          // 标题
          h1: ({ children }) => (
            <h1 className="text-4xl md:text-5xl font-bold mb-6 mt-8 pb-3 border-b border-gray-700 text-transparent bg-clip-text bg-gradient-to-r from-neon-lime to-neon-cyan">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-3xl md:text-4xl font-bold mb-4 mt-8 text-gray-100">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-2xl md:text-3xl font-bold mb-3 mt-6 text-gray-100">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-xl md:text-2xl font-bold mb-2 mt-4 text-gray-200">
              {children}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className="text-lg md:text-xl font-bold mb-2 mt-4 text-gray-300">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="text-base md:text-lg font-bold mb-2 mt-4 text-gray-400">
              {children}
            </h6>
          ),

          // 段落
          p: ({ children }) => (
            <p className="mb-6 text-gray-300 leading-[1.8] text-lg">
              {children}
            </p>
          ),

          // 列表
          ul: ({ children }) => (
            <ul className="mb-6 text-gray-300 space-y-2 pl-6 list-disc list-outside">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-6 text-gray-300 space-y-2 pl-0 list-decimal list-outside">
              {children}
            </ol>
          ),
          li: ({ children, id, className, node }: any) => {
            // 检查是否是脚注列表项（ID 以 user-content-fn- 开头）
            if (id && id.toString().startsWith('user-content-fn-')) {
              return (
                <li
                  id={id}
                  className="ml-4 text-sm text-gray-400 border-l border-gray-700 pl-4 my-3 scroll-mt-16"
                >
                  {children}
                </li>
              );
            }

            // 找到第一个段落标签，将其内容直接展开（不保留 p 标签）
            const childrenArray = React.Children.toArray(children);
            let firstParagraphFound = false;

            // 找到第一个 p 标签并提取其内容
            const processedChildren = childrenArray.map((child: any) => {
              if (React.isValidElement(child) && child.type === 'p') {
                const isFirst = !firstParagraphFound;
                firstParagraphFound = true;

                // 第一个段落：直接返回其 children（不包装在 p 标签中）
                if (isFirst) {
                  return (
                    <span className="mb-0 text-gray-300 leading-[1.8] text-lg">
                      {child.props?.children}
                    </span>
                  );
                }

                // 后续段落：保持为块级元素
                return React.cloneElement(child as React.ReactElement, {
                  className: 'mb-6 text-gray-300 leading-[1.8] text-lg',
                  style: { display: 'block', marginTop: '0.5rem' },
                });
              }
              return child;
            });

            return (
              <li className="ml-2 leading-relaxed">
                {processedChildren}
              </li>
            );
          },

          // 任务列表
          input: ({ type, checked, ...props }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly
                  className="mr-2 accent-neon-lime w-4 h-4 cursor-not-allowed"
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },

          // 代码
          code: ({ inline, children, className }: any) => {
            // 只处理行内代码
            if (inline || !className) {
              return (
                <code className="bg-gradient-to-r from-neon-lime/10 to-neon-cyan/10 text-neon-lime px-2 py-1 rounded-md text-sm font-mono border border-neon-lime/20">
                  {children}
                </code>
              );
            }
            // 代码块由 pre 组件处理，这里返回原始元素
            return (
              <code className={className} style={{ whiteSpace: 'pre' }}>
                {children}
              </code>
            );
          },
          pre: ({ children, className }: any) => {
            // pre 元素包装 code 元素
            return (
              <CodeBlock language={className?.replace('language-', '')}>
                {children}
              </CodeBlock>
            );
          },

          // 引用
          blockquote: ({ children }) => (
            <blockquote className="my-6 pl-6 border-l-4 border-neon-lime bg-gradient-to-r from-neon-lime/5 to-transparent py-4 pr-4 rounded-r-lg">
              <div className="text-gray-300 italic leading-relaxed">
                {children}
              </div>
            </blockquote>
          ),

          // 链接
          a: ({ href, children, className, node }: any) => {
            // 检查是否是脚注链接（引用或返回）
            const isFootnoteLink = className?.includes('footnote-ref') ||
                                  className?.includes('footnote-backref') ||
                                  href?.startsWith('#user-content-fn-') ||
                                  href?.startsWith('#user-content-fnref-');

            // 调试：记录所有脚注相关的链接
            if (href?.includes('fn') || href?.includes('fnref')) {
              console.log('[a] Footnote link:', { href, className, isFootnoteLink });
            }

            return (
              <a
                href={href}
                className={
                  isFootnoteLink
                    ? 'text-neon-lime hover:text-neon-cyan transition-colors cursor-pointer'
                    : 'text-neon-cyan hover:text-neon-lime underline underline-offset-2 decoration-neon-cyan/30 hover:decoration-neon-lime/50 transition-all duration-200 font-medium'
                }
              >
                {children}
              </a>
            );
          },

          // 图片
          img: ({ src, alt }) => (
            <div className="my-8 relative group overflow-hidden rounded-xl border border-gray-700/50 shadow-2xl">
              <img
                src={src}
                alt={alt}
                className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              {alt && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-sm text-gray-200">{alt}</p>
                </div>
              )}
            </div>
          ),

          // 表格
          table: ({ children }) => (
            <div className="my-8 overflow-x-auto rounded-xl border border-gray-700/50 shadow-xl">
              <table className="min-w-full divide-y divide-gray-700">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gradient-to-r from-gray-800 to-gray-800/50">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-gray-700/50 bg-gray-900/30">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-gray-800/50 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-6 py-4 text-sm text-gray-300">
              {children}
            </td>
          ),

          // 分隔线
          hr: () => (
            <hr className="my-12 border-t border-gray-700/50" />
          ),

          // 强调
          strong: ({ children }) => (
            <strong className="font-bold text-gray-100">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-gray-200">
              {children}
            </em>
          ),

          // 删除线
          del: ({ children }) => (
            <del className="line-through text-gray-500 decoration-2">
              {children}
            </del>
          ),

          // 脚注引用 - 使用引用计数生成正确的 ID
          sup: ({ children, id, node }: any) => {
            const supRef = useRef<HTMLElement>(null);

            React.useEffect(() => {
              if (supRef.current) {
                const aElement = supRef.current.querySelector('a');
                if (aElement) {
                  const href = aElement.getAttribute('href');
                  console.log('[sup] Found a tag with href:', href);

                  // remark-footnotes 生成的链接格式：#user-content-fn-1
                  const match = href?.match(/^#user-content-fn-(.+)$/);
                  if (match) {
                    const footnoteId = match[1];

                    // 获取并增加这个脚注的引用计数
                    const count = (footnoteRefCounts.get(footnoteId) || 0) + 1;
                    footnoteRefCounts.set(footnoteId, count);

                    // 根据引用次数生成正确的 ID
                    const suffix = count === 1 ? '' : `-${count}`;
                    const supId = `user-content-fnref-${footnoteId}${suffix}`;

                    console.log('[sup] Footnote ID:', footnoteId, 'Count:', count, 'Setting ID to:', supId);
                    supRef.current.setAttribute('id', supId);
                  }
                }
              }
            }, []);

            return (
              <sup
                ref={supRef}
                className="text-neon-lime ml-1 scroll-mt-16"
              >
                {children}
              </sup>
            );
          },

          // 脚注列表
          ol: ({ children, className }: any) => {
            if (className?.includes('footnotes')) {
              return (
                <ol className="mt-12 pt-8 border-t border-gray-700 list-none pl-0">
                  {children}
                </ol>
              );
            }
            return (
              <ol className="mb-6 text-gray-300 space-y-2 pl-4 list-decimal list-inside">
                {children}
              </ol>
            );
          },

          // 高亮标记
          mark: ({ children }) => (
            <mark className="bg-neon-lime/20 text-neon-lime px-1.5 py-0.5 rounded font-medium">
              {children}
            </mark>
          ),

          // HTML 容器（details/summary）
          details: ({ children }) => (
            <details className="my-6 bg-gray-800/50 rounded-lg border border-gray-700 p-4">
              {children}
            </details>
          ),
          summary: ({ children }) => (
            <summary className="cursor-pointer font-medium text-neon-lime hover:text-neon-cyan transition-colors select-none">
              {children}
            </summary>
          ),

          // 原始 HTML
          div: ({ children, className, style }: any) => (
            <div className={className} style={style}>
              {children}
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
