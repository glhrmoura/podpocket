import { NextResponse } from 'next/server';

import {
  getPodcastById,
  getPodcastSourceImageUrl,
} from '@/server/services/catalog';
import { resizeRemoteImage } from '@/server/services/image-resize';
import { needsSelfHostedImage } from '@/utils/podcast-image';
import { getEpisodeImageUrl } from '@/server/services/episodes';
import { EPISODE_IMAGE_WIDTHS } from '@/utils/episode-image';
import { readFeedImages } from '@/server/db/podcasts-rss';

export const runtime = 'nodejs';
export const maxDuration = 60;

const CACHE_CONTROL =
  'public, max-age=31536000, s-maxage=2592000, stale-while-revalidate=86400';
const FALLBACK_CACHE_CONTROL = 'public, max-age=3600, s-maxage=3600';
const PENDING_CACHE_CONTROL = 'public, max-age=0, s-maxage=60';
const SOURCE_WAIT_MS = 1500;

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
    const episodeImage = await getEpisodeImageUrl(
      params.feedId,
      params.episodeId
    );
    const podcastSource = getPodcastSourceImageUrl(params.feedId);
    sourceUrl =
      episodeImage ||
      (needsSelfHostedImage(podcastSource)
        ? readFeedImages()[params.feedId] || ''
        : podcastSource);

    if (!sourceUrl) {
      return new NextResponse(null, { status: 404 });
    }

    const width = pickWidth(new URL(request.url).searchParams.get('w'));
    const image = await resizeRemoteImage(sourceUrl, width, SOURCE_WAIT_MS);

    if (!image) {
      const cover = new URL(
        `/api/podcasts/${encodeURIComponent(params.feedId)}/image?w=${width}`,
        request.url
      );
      return NextResponse.redirect(cover, {
        status: 302,
        headers: { 'Cache-Control': PENDING_CACHE_CONTROL },
      });
    }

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
        headers: { 'Cache-Control': FALLBACK_CACHE_CONTROL },
      });
    }

    return new NextResponse(null, { status: 502 });
  }
}
