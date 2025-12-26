import { NextResponse } from 'next/server';

/**
 * 测试相册 API 连接
 * GET /api/test-gallery
 */
export async function GET() {
  const galleryApiUrl = process.env.NEXT_PUBLIC_GALLERY_API_URL;

  if (!galleryApiUrl || galleryApiUrl === 'http://120.48.19.58:3000') {
    return NextResponse.json({
      success: false,
      error: '相册 API URL 未配置',
      message: '请在 .env.local 中配置 NEXT_PUBLIC_GALLERY_API_URL',
      currentUrl: galleryApiUrl,
      hint: '配置示例：NEXT_PUBLIC_GALLERY_API_URL=http://120.48.19.58:3000',
    });
  }

  try {
    // 测试连接相册 API（在服务器端发起请求）
    const response = await fetch(
      `${galleryApiUrl}/api/photos?page=1&limit=1`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `相册 API 返回错误: ${response.statusText}`,
        status: response.status,
        url: `${galleryApiUrl}/api/photos`,
        hint: '请检查相册 API 服务是否正常运行',
      });
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      message: '相册 API 连接成功',
      apiUrl: galleryApiUrl,
      endpoint: `${galleryApiUrl}/api/photos`,
      data: data,
      tips: {
        totalPhotos: data.total || 0,
        currentPage: data.page || 1,
        hasMore: data.hasMore || false,
        samplePhoto: (data.photos || [])[0],
      },
      notes: [
        '✅ 服务器端连接成功',
        '✅ 相册 API 正常响应',
        '✅ 数据格式正确',
      ],
    });
  } catch (error) {
    console.error('Gallery API test error:', error);
    return NextResponse.json({
      success: false,
      error: '连接相册 API 失败',
      message: error instanceof Error ? error.message : '未知错误',
      apiUrl: galleryApiUrl,
      hints: [
        '请检查 NEXT_PUBLIC_GALLERY_API_URL 配置',
        '请检查相册 API 服务是否正常运行',
        '请检查网络连接',
        '如果是 HTTP API，请确认防火墙设置',
      ],
    });
  }
}
