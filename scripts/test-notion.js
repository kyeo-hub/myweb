/**
 * 测试 Notion API 配置
 * 运行: node scripts/test-notion.js
 */

require('dotenv').config({ path: '.env.local' });
const { Client } = require('@notionhq/client');

async function testNotionConfig() {
  const token = process.env.NOTION_TOKEN;
  const blogDbId = process.env.NOTION_BLOG_DATABASE_ID;
  const projectDbId = process.env.NOTION_PROJECT_DATABASE_ID;

  console.log('=== Notion 配置测试 ===\n');

  // 1. 检查环境变量
  console.log('1. 环境变量检查:');
  console.log('   NOTION_TOKEN:', token ? `${token.substring(0, 10)}...` : '未设置');
  console.log('   NOTION_BLOG_DATABASE_ID:', blogDbId || '未设置');
  console.log('   NOTION_PROJECT_DATABASE_ID:', projectDbId || '未设置');

  if (!token) {
    console.log('\n❌ 错误: NOTION_TOKEN 未设置');
    process.exit(1);
  }

  if (!token.startsWith('secret_')) {
    console.log('\n⚠️  警告: NOTION_TOKEN 格式不正确，应该以 "secret_" 开头');
  }

  // 2. 初始化客户端
  console.log('\n2. 初始化客户端...');
  const client = new Client({
    auth: token,
    timeoutMs: 30000,
  });

  // 3. 测试连接
  console.log('\n3. 测试 API 连接...');
  try {
    const user = await client.users.me({});
    console.log('   ✅ 连接成功');
    console.log('   用户:', user.name || user.id);
  } catch (error) {
    console.log('   ❌ 连接失败:', error.message);
    
    if (error.code === 'unauthorized') {
      console.log('\n💡 提示: API Token 无效或已过期');
      console.log('   请访问 https://www.notion.so/my-integrations 重新获取 Token');
    }
    process.exit(1);
  }

  // 4. 测试数据库访问
  console.log('\n4. 测试数据库访问...');

  if (blogDbId) {
    try {
      console.log(`   测试 Blog 数据库 (${blogDbId})...`);
      await client.databases.retrieve({ database_id: blogDbId });
      console.log('   ✅ Blog 数据库可访问');
    } catch (error) {
      console.log('   ❌ Blog 数据库访问失败:', error.message);
      
      if (error.code === 'object_not_found') {
        console.log('   💡 提示: 数据库 ID 不正确');
      }
      if (error.code === 'unauthorized') {
        console.log('   💡 提示: 集成没有访问此数据库的权限');
        console.log('   请在 Notion 中打开数据库，点击右上角 "⋯" → "Add connections" → 选择你的集成');
      }
    }
  }

  if (projectDbId) {
    try {
      console.log(`   测试 Project 数据库 (${projectDbId})...`);
      await client.databases.retrieve({ database_id: projectDbId });
      console.log('   ✅ Project 数据库可访问');
    } catch (error) {
      console.log('   ❌ Project 数据库访问失败:', error.message);
      
      if (error.code === 'object_not_found') {
        console.log('   💡 提示: 数据库 ID 不正确');
      }
      if (error.code === 'unauthorized') {
        console.log('   💡 提示: 集成没有访问此数据库的权限');
        console.log('   请在 Notion 中打开数据库，点击右上角 "⋯" → "Add connections" → 选择你的集成');
      }
    }
  }

  // 5. 测试搜索功能
  console.log('\n5. 测试搜索功能...');
  try {
    const searchResults = await client.search({});
    console.log('   ✅ 搜索功能正常');
    console.log(`   找到 ${searchResults.results?.length || 0} 个结果`);
  } catch (error) {
    console.log('   ❌ 搜索失败:', error.message);
  }

  console.log('\n=== 测试完成 ===');
}

testNotionConfig().catch(error => {
  console.error('\n💥 测试失败:', error);
  process.exit(1);
});
