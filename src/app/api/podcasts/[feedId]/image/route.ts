import { NextResponse } from 'next/server';

import {
  getPodcastById,
  getPodcastSourceImageUrl,
} from '@/server/services/catalog';
import { resizeRemoteImage } from '@/server/services/image-resize';
import { getPodcastFeedImageUrl } from '@/server/services/episodes';
import { readFeedImages } from '@/server/db/podcasts-rss';
import {
  needsSelfHostedImage,
  PODCAST_IMAGE_WIDTHS,
} from '@/utils/podcast-image';

export const runtime = 'nodejs';
export const maxDuration = 60;

const CACHE_CONTROL =
  'public, max-age=31536000, s-maxage=2592000, stale-while-revalidate=86400';
const MISSING_CACHE_CONTROL = 'public, max-age=3600, s-maxage=86400';
const PENDING_CACHE_CONTROL = 'public, max-age=0, s-maxage=60';
const SOURCE_WAIT_MS = 2500;
const DEFAULT_WIDTH = 384;

interface RouteContext {
  params: { feedId: string };
}

function pickWidth(value: string | null): number {
  const requested = Number(value) || DEFAULT_WIDTH;
  return (
    PODCAST_IMAGE_WIDTHS.find((width) => width >= requested) ??
    PODCAST_IMAGE_WIDTHS[PODCAST_IMAGE_WIDTHS.length - 1]
  );
}

async function resolveSourceUrl(feedId: string): Promise<string> {
  const catalogSource = getPodcastSourceImageUrl(feedId);
  if (!needsSelfHostedImage(catalogSource)) return catalogSource;

  const knownFeedImage = readFeedImages()[feedId];
  if (knownFeedImage) return knownFeedImage;

  const feedImage = await getPodcastFeedImageUrl(feedId);
  return needsSelfHostedImage(feedImage) ? '' : feedImage;
}

export async function GET(request: Request, { params }: RouteContext) {
  if (!getPodcastById(params.feedId)) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const sourceUrl = await resolveSourceUrl(params.feedId);
    if (!sourceUrl) {
      throw new Error('Podcast image not found');
    }

    const width = pickWidth(new URL(request.url).searchParams.get('w'));
    const image = await resizeRemoteImage(sourceUrl, width, SOURCE_WAIT_MS);

    if (!image) {
      return NextResponse.redirect(sourceUrl, {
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
    console.error('Failed to load podcast image:', error);

    return new NextResponse(null, {
      status: 204,
      headers: { 'Cache-Control': MISSING_CACHE_CONTROL },
    });
  }
}
