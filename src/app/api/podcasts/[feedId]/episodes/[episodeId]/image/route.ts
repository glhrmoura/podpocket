import { NextResponse } from 'next/server';
import sharp from 'sharp';

import { getPodcastById } from '@/server/services/catalog';
import { listEpisodesByPodcastId } from '@/server/services/episodes';
import { EPISODE_IMAGE_WIDTHS } from '@/utils/episodeImage';

export const runtime = 'nodejs';

const CACHE_CONTROL =
  'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400';

interface RouteContext {
  params: { feedId: string; episodeId: string };
}

function pickWidth(value: string | null): number {
  const requested = Number(value);
  return (
    EPISODE_IMAGE_WIDTHS.find((width) => width >= requested) ??
    EPISODE_IMAGE_WIDTHS[EPISODE_IMAGE_WIDTHS.length - 1]
  );
}

export async function GET(request: Request, { params }: RouteContext) {
  const podcast = getPodcastById(params.feedId);
  if (!podcast) {
    return new NextResponse(null, { status: 404 });
  }

  let sourceUrl = '';

  try {
    const episodes = await listEpisodesByPodcastId(params.feedId);
    const episode = episodes.find((item) => item.id === params.episodeId);
    sourceUrl = episode?.imageUrl || podcast.imageUrl;

    if (!sourceUrl) {
      return new NextResponse(null, { status: 404 });
    }

    const width = pickWidth(new URL(request.url).searchParams.get('w'));
    const source = await fetch(sourceUrl, { cache: 'no-store' });
    const type = source.headers.get('content-type') || '';

    if (!source.ok || !type.startsWith('image/')) {
      throw new Error(`Unusable image response: ${source.status} ${type}`);
    }

    const image = await sharp(Buffer.from(await source.arrayBuffer()))
      .rotate()
      .resize({ width, height: width, fit: 'cover', withoutEnlargement: true })
      .webp({ quality: 72 })
      .toBuffer();

    return new NextResponse(image, {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': CACHE_CONTROL,
      },
    });
  } catch (error) {
    console.error('Failed to resize episode image:', error);

    if (sourceUrl) {
      return NextResponse.redirect(sourceUrl, {
        status: 302,
        headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
      });
    }

    return new NextResponse(null, { status: 502 });
  }
}
