import { NextResponse } from 'next/server';

/**
 * 代理相册 API 请求
 * 避免浏览器端的 CORS 问题
 * GET /api/proxy-gallery?page=1&limit=20
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '20';

  const galleryApiUrl = process.env.NEXT_PUBLIC_GALLERY_API_URL;

  if (!galleryApiUrl) {
    return NextResponse.json(
      {
        error: '相册 API URL 未配置',
        message: '请在 .env.local 中配置 NEXT_PUBLIC_GALLERY_API_URL',
      },
      { status: 500 }
    );
  }

  try {
    // 在服务器端发起请求，避免 CORS 问题
    const response = await fetch(
      `${galleryApiUrl}/api/photos?page=${page}&limit=${limit}`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        // 服务器端可以忽略 SSL 证书验证（仅用于开发）
        // @ts-ignore - Node.js fetch 不支持 insecure 选项
        // @ts-nocheck
      }
    );

    if (!response.ok) {
      console.error('Gallery API error:', response.status, response.statusText);
      return NextResponse.json(
        {
          error: `相册 API 返回错误: ${response.statusText}`,
          status: response.status,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error proxying gallery API:', error);
    return NextResponse.json(
      {
        error: '代理相册 API 失败',
        message: error instanceof Error ? error.message : '未知错误',
        url: galleryApiUrl,
      },
      { status: 500 }
    );
  }
}
