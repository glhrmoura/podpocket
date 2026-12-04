import { NextResponse } from 'next/server';
import sharp from 'sharp';

import {
  getPodcastById,
  getPodcastSourceImageUrl,
} from '@/server/services/catalog';
import { getPodcastFeedImageUrl } from '@/server/services/episodes';
import { readFeedImages } from '@/server/db/podcasts-rss';
import {
  needsSelfHostedImage,
  PODCAST_IMAGE_WIDTHS,
} from '@/utils/podcast-image';

export const runtime = 'nodejs';

const CACHE_CONTROL =
  'public, max-age=31536000, s-maxage=2592000, stale-while-revalidate=86400';
const MISSING_CACHE_CONTROL = 'public, max-age=3600, s-maxage=86400';
const SOURCE_TIMEOUT_MS = 5000;
const DEFAULT_WIDTH = 384;

function isImageType(type: string): boolean {
  return (
    !type ||
    type.startsWith('image/') ||
    type.startsWith('application/octet-stream')
  );
}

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
    console.error('Failed to load podcast image:', error);

    return new NextResponse(null, {
      status: 204,
      headers: { 'Cache-Control': MISSING_CACHE_CONTROL },
    });
  }
}
