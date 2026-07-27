import { NextResponse } from 'next/server';

import { getPodcastById } from '@/server/services/catalog';

export const revalidate = 3600;

interface RouteContext {
  params: { feedId: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const podcast = getPodcastById(params.feedId);

    if (!podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 });
    }

    return NextResponse.json(podcast);
  } catch (error) {
    console.error('Failed to get podcast:', error);
    return NextResponse.json(
      { error: 'Failed to get podcast' },
      { status: 500 }
    );
  }
}
