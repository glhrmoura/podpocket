import { NextResponse } from 'next/server';

import { listHomeSections } from '@/server/services/home';

export const revalidate = 3600;

export function GET() {
  return NextResponse.json(listHomeSections(), {
    headers: {
      'Cache-Control':
        'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
