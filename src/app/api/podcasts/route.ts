import { NextResponse } from 'next/server';

import { listPodcasts } from '@/server/services/catalog';

export const revalidate = 3600;

export async function GET() {
  try {
    const podcasts = listPodcasts();
    return NextResponse.json(podcasts);
  } catch (error) {
    console.error('Failed to list podcasts:', error);
    return NextResponse.json(
      { error: 'Failed to list podcasts' },
      { status: 500 }
    );
  }
}
