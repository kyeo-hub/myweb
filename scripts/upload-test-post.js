/**
 * 上传测试博客文章到 WebDAV
 * 运行命令: npm run upload:test
 */

const { createClient } = require('webdav');
const fs = require('fs');
const path = require('path');

// 加载环境变量
require('dotenv').config({ path: '.env.local' });

// 配置
const WEBDAV_URL = process.env.WEBDAV_URL;
const WEBDAV_USERNAME = process.env.WEBDAV_USERNAME;
const WEBDAV_PASSWORD = process.env.WEBDAV_PASSWORD;
const WEBDAV_BLOG_PATH = process.env.WEBDAV_BLOG_PATH || '/Blog';

async function uploadTestPost() {
  console.log('[Upload] 开始上传测试文章...');

  // 检查环境变量
  if (!WEBDAV_URL || !WEBDAV_USERNAME || !WEBDAV_PASSWORD) {
    console.error('[Upload] 错误: 缺少 WebDAV 配置环境变量');
    console.error('[Upload] 请确保设置了 WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD');
    process.exit(1);
  }

  // 创建 WebDAV 客户端
  const client = createClient(WEBDAV_URL, {
    username: WEBDAV_USERNAME,
    password: WEBDAV_PASSWORD,
  });

  console.log('[Upload] WebDAV 客户端已创建:', WEBDAV_URL);

  try {
    // 检查 Blog 目录是否存在
    console.log('[Upload] 检查目录:', WEBDAV_BLOG_PATH);

    try {
      await client.stat(WEBDAV_BLOG_PATH);
      console.log('[Upload] 目录已存在');
    } catch (error) {
      console.log('[Upload] 目录不存在，创建目录...');
      await client.createDirectory(WEBDAV_BLOG_PATH);
      console.log('[Upload] 目录创建成功');
    }

    // 读取测试文件
    const testFilePath = path.join(__dirname, '..', 'test-blog-post.md');
    if (!fs.existsSync(testFilePath)) {
      throw new Error(`测试文件不存在: ${testFilePath}`);
    }

    const fileContent = fs.readFileSync(testFilePath, 'utf-8');
    console.log('[Upload] 读取测试文件成功，大小:', fileContent.length, '字节');

    // 上传文件
    const remotePath = `${WEBDAV_BLOG_PATH}/markdown-test.md`;
    console.log('[Upload] 上传文件到:', remotePath);

    await client.putFileContents(remotePath, fileContent);

    console.log('[Upload] ✅ 上传成功！');
    console.log('[Upload] 文件路径:', remotePath);
    console.log('[Upload] 访问链接:', `http://localhost:3000/blog/markdown-test`);

  } catch (error) {
    console.error('[Upload] ❌ 上传失败:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// 运行上传
uploadTestPost();
