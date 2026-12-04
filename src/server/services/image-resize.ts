import sharp from 'sharp';
import { unstable_cache } from 'next/cache';

const SOURCE_TIMEOUT_MS = 10000;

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
  width: number
): Promise<Buffer> {
  return Buffer.from(await readResizedImage(sourceUrl, width), 'base64');
}
