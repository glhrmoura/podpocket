import sharp from 'sharp';
import { unstable_cache } from 'next/cache';
import { waitUntil } from '@vercel/functions';

const SOURCE_TIMEOUT_MS = 45000;

function isImageType(type: string): boolean {
  return (
    !type ||
    type.startsWith('image/') ||
    type.startsWith('application/octet-stream')
  );
}

async function fetchResizedImage(
  sourceUrl: string,
  width: number
): Promise<string> {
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

  return image.toString('base64');
}

const readResizedImage = unstable_cache(fetchResizedImage, ['resized-image'], {
  revalidate: false,
});

export async function resizeRemoteImage(
  sourceUrl: string,
  width: number,
  waitMs: number
): Promise<Buffer | null> {
  const pending = readResizedImage(sourceUrl, width);
  waitUntil(pending.catch(() => undefined));

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), waitMs);
  });

  try {
    const encoded = await Promise.race([pending, timeout]);
    return encoded === null ? null : Buffer.from(encoded, 'base64');
  } finally {
    clearTimeout(timer);
  }
}
