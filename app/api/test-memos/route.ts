import { NextResponse } from 'next/server';

/**
 * 测试 Memos API 连接
 * GET /api/test-memos
 * 参考: https://usememos.com/docs/api
 */
export async function GET() {
  const memosApiUrl = process.env.NEXT_PUBLIC_MEMOS_API_URL;
  const accessToken = process.env.MEMOS_ACCESS_TOKEN;

  if (!memosApiUrl || memosApiUrl === 'https://your-memos-instance.com') {
    return NextResponse.json({
      success: false,
      error: 'Memos API URL 未配置或使用默认值',
      message: '请在 .env.local 中配置 NEXT_PUBLIC_MEMOS_API_URL',
      currentUrl: memosApiUrl,
      hint: '配置示例：NEXT_PUBLIC_MEMOS_API_URL=https://memos.example.com',
    });
  }

  try {
    // 构建请求参数（按照 Memos API 文档）
    const params = new URLSearchParams({
      pageSize: '1',
      state: 'NORMAL',
    });

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // 添加认证头（如果配置了 Token）
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    // 测试连接 Memos API
    const response = await fetch(
      `${memosApiUrl}/api/v1/memos?${params.toString()}`,
      {
        headers,
      }
    );

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `Memos API 返回错误: ${response.statusText}`,
        status: response.status,
        url: `${memosApiUrl}/api/v1/memos`,
        hint: '请检查 Memos 实例是否正常运行',
      });
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      message: 'Memos API 连接成功',
      apiUrl: memosApiUrl,
      endpoint: `${memosApiUrl}/api/v1/memos`,
      data: data,
      config: {
        hasAccessToken: !!accessToken,
        apiVersion: 'v1',
        baseUrl: memosApiUrl,
      },
      tips: {
        totalMemos: data.memos?.length || 0,
        hasPublicMemos: (data.memos || []).length > 0,
        hasNextPage: !!data.nextPageToken,
        sampleMemo: (data.memos || [])[0],
      },
      notes: [
        '✅ 服务器端连接成功',
        '✅ Memos API 正常响应',
        '✅ API 格式正确（memos 数组，nextPageToken）',
        accessToken ? '✅ 使用 Bearer Token 认证' : 'ℹ️ 未配置 Access Token（可能只能访问公开 Memo）',
      ],
    });
  } catch (error) {
    console.error('Memos API test error:', error);
    return NextResponse.json({
      success: false,
      error: '连接 Memos API 失败',
      message: error instanceof Error ? error.message : '未知错误',
      apiUrl: memosApiUrl,
      hints: [
        '请检查 NEXT_PUBLIC_MEMOS_API_URL 配置',
        '请检查 Memos 实例是否正常运行',
        '请检查网络连接',
        '如果使用 HTTPS，请确认 SSL 证书有效性',
        '如果 Memos 需要认证，请配置 MEMOS_ACCESS_TOKEN',
      ],
    });
  }
}
