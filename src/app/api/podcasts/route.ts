import { NextResponse } from 'next/server';

import { listPodcasts } from '@/server/services/catalog';
import { DEFAULT_SEARCH_SORT, sortPodcasts } from '@/utils/search';

export const revalidate = 3600;

export async function GET() {
  try {
    const podcasts = sortPodcasts(listPodcasts(), DEFAULT_SEARCH_SORT);
    return NextResponse.json(podcasts, {
      headers: {
        'Cache-Control':
          'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Failed to list podcasts:', error);
    return NextResponse.json(
      { error: 'Failed to list podcasts' },
      { status: 500 }
    );
  }
}
