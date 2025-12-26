import { NextResponse } from 'next/server';
import { memosApi } from '@/lib/api';

export async function GET() {
  try {
    console.log('[Debug] Starting debug check...');

    // 获取 memos 和用户信息
    const result = await memosApi.getMemosWithUsers(5);

    console.log('[Debug] Memos:', result.memos.length);
    console.log('[Debug] Users:', result.users.size);

    // 构建诊断信息
    const diagnostics = {
      success: true,
      timestamp: new Date().toISOString(),
      summary: {
        memosCount: result.memos.length,
        usersCount: result.users.size,
      },
      memos: result.memos.map((memo) => ({
        id: memo.id,
        content: memo.content.substring(0, 100) + '...',
        creatorId: memo.creatorId,
        creatorName: memo.creatorName,
        hasUserAttached: !!memo.user,
        userIds: Array.from(result.users.keys()),
      })),
    users: Array.from(result.users.entries()).map(([id, user]) => ({
      id,
      displayName: user.displayName,
      username: user.username,
      hasAvatar: !!user.avatarUrl,
      avatarUrl: user.avatarUrl,
      avatarUrlStartsWithHttp: user.avatarUrl?.startsWith('http://') || user.avatarUrl?.startsWith('https://'),
    })),
    };

    console.log('[Debug] Diagnostics:', JSON.stringify(diagnostics, null, 2));

    return NextResponse.json(diagnostics);
  } catch (error) {
    console.error('[Debug] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 });
  }
}
