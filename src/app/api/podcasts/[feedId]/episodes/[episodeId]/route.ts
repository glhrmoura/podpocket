import { NextResponse } from 'next/server';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';

interface RouteContext {
  params: { feedId: string; episodeId: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  if (!getPodcastById(params.feedId)) {
    return NextResponse.json({ error: 'Podcast not found' }, { status: 404 });
  }

  try {
    const episodes = await listEpisodesByPodcastId(params.feedId);
    const episode = episodes.find((item) => item.id === params.episodeId);

    if (!episode) {
      return NextResponse.json({ error: 'Episode not found' }, { status: 404 });
    }

    return NextResponse.json(
      { description: episode.description },
      {
        headers: {
          'Cache-Control':
            'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
        },
      }
    );
  } catch (error) {
    console.error('Failed to load episode:', error);
    return NextResponse.json(
      { error: 'Failed to load episode' },
      { status: 500 }
    );
  }
}
