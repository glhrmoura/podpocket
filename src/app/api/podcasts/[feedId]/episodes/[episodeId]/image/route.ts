import { NextResponse } from 'next/server';
import sharp from 'sharp';

import {
  getPodcastById,
  getPodcastSourceImageUrl,
} from '@/server/services/catalog';
import { needsSelfHostedImage } from '@/utils/podcast-image';
import { listEpisodesByPodcastId } from '@/server/services/episodes';
import { EPISODE_IMAGE_WIDTHS } from '@/utils/episode-image';
import { readFeedImages } from '@/server/db/podcasts-rss';

export const runtime = 'nodejs';

const CACHE_CONTROL =
  'public, max-age=31536000, s-maxage=2592000, stale-while-revalidate=86400';
const FALLBACK_CACHE_CONTROL = 'public, max-age=86400, s-maxage=604800';
const SOURCE_TIMEOUT_MS = 3000;

function isImageType(type: string): boolean {
  return (
    !type ||
    type.startsWith('image/') ||
    type.startsWith('application/octet-stream')
  );
}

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
    const podcastSource = getPodcastSourceImageUrl(params.feedId);
    sourceUrl =
      episode?.imageUrl ||
      (needsSelfHostedImage(podcastSource)
        ? readFeedImages()[params.feedId] || ''
        : podcastSource);

    if (!sourceUrl) {
      return new NextResponse(null, { status: 404 });
    }

    const width = pickWidth(new URL(request.url).searchParams.get('w'));
    const source = await fetch(sourceUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS),
    });
    const type = source.headers.get('content-type') || '';

    if (!source.ok || !isImageType(type)) {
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
        headers: { 'Cache-Control': FALLBACK_CACHE_CONTROL },
      });
    }

    return new NextResponse(null, { status: 502 });
  }
}
