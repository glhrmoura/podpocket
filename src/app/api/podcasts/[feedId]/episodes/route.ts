import { NextResponse } from 'next/server';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';

export const revalidate = 3600;

interface RouteContext {
  params: { feedId: string };
}

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const podcast = getPodcastById(params.feedId);

    if (!podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const fresh = searchParams.get('fresh') === '1';
    const compact = searchParams.get('compact') === '1';
    const episodes = await listEpisodesByPodcastId(params.feedId, { fresh });

    return NextResponse.json(
      compact
        ? episodes.map((episode) => ({ ...episode, description: '' }))
        : episodes,
      fresh
        ? undefined
        : {
            headers: {
              'Cache-Control':
                'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
            },
          }
    );
  } catch (error) {
    console.error('Failed to list episodes:', error);
    return NextResponse.json(
      { error: 'Failed to list episodes' },
      { status: 500 }
    );
  }
}
