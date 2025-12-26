import { NextResponse } from 'next/server';

export async function GET() {
  const memosApiUrl = process.env.NEXT_PUBLIC_MEMOS_API_URL;
  const accessToken = process.env.MEMOS_ACCESS_TOKEN;

  if (!memosApiUrl || memosApiUrl === 'https://your-memos-instance.com') {
    return NextResponse.json({
      success: false,
      message: '请在 .env.local 中配置 NEXT_PUBLIC_MEMOS_API_URL',
      hint: '配置示例：NEXT_PUBLIC_MEMOS_API_URL=https://memos.example.com',
    });
  }

  try {
    // 测试获取 memos 列表
    console.log('[Test] Fetching memos from:', memosApiUrl);

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const memosResponse = await fetch(
      `${memosApiUrl}/api/v1/memos?pageSize=3`,
      {
        cache: 'no-store',
        headers,
      }
    );

    if (!memosResponse.ok) {
      return NextResponse.json({
        success: false,
        error: `Memos API 返回错误: ${memosResponse.status} ${memosResponse.statusText}`,
        url: `${memosApiUrl}/api/v1/memos?pageSize=3`,
      });
    }

    const memosData = await memosResponse.json();
    console.log('[Test] Memos data:', JSON.stringify(memosData, null, 2));

    // 提取用户 ID
    const userIds = new Set<number>();
    (memosData.memos || []).forEach((memo: any) => {
      const creatorId = typeof memo.creator === 'string'
        ? parseInt(memo.creator)
        : memo.creator?.id;
      if (creatorId) {
        userIds.add(creatorId);
      }
    });

    console.log('[Test] Found user IDs:', Array.from(userIds));

    // 测试获取用户信息
    const usersData = [];
    for (const userId of userIds) {
      console.log(`[Test] Fetching user ${userId}...`);

      const userResponse = await fetch(
        `${memosApiUrl}/api/v1/users/${userId}`,
        {
          cache: 'no-store',
          headers,
        }
      );

      if (userResponse.ok) {
        const userData = await userResponse.json();
        console.log(`[Test] User ${userId} data:`, userData);
        usersData.push({
          userId,
          success: true,
          data: userData,
        });
      } else {
        console.error(`[Test] Failed to fetch user ${userId}:`, userResponse.status);
        usersData.push({
          userId,
          success: false,
          error: `${userResponse.status} ${userResponse.statusText}`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      memosApiUrl,
      hasAccessToken: !!accessToken,
      memosCount: memosData.memos?.length || 0,
      uniqueUserIds: Array.from(userIds),
      users: usersData,
      sampleMemo: memosData.memos?.[0] || null,
    });

  } catch (error) {
    console.error('[Test] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      hint: '请检查 Memos API URL 和 Access Token 配置是否正确',
    });
  }
}
