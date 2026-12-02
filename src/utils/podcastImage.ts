import { generateId } from '@/utils/id';

export const PODCAST_IMAGE_WIDTHS = [128, 192, 256, 320, 384, 512] as const;

const PODCAST_IMAGE_PATH = /^\/api\/podcasts\/[^/]+\/image(\?|$)/;

const SELF_HOSTED_IMAGE_HOSTS = ['podcastaddict.com'];

export function podcastImagePath(podcastId: string, version = ''): string {
  const path = `/api/podcasts/${encodeURIComponent(podcastId)}/image`;
  return version ? `${path}?v=${version}` : path;
}

export function isPodcastImagePath(src: string): boolean {
  return PODCAST_IMAGE_PATH.test(src);
}

export function podcastImageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  const size =
    PODCAST_IMAGE_WIDTHS.find((item) => item >= width) ??
    PODCAST_IMAGE_WIDTHS[PODCAST_IMAGE_WIDTHS.length - 1];
  return `${src}${src.includes('?') ? '&' : '?'}w=${size}`;
}

export function needsSelfHostedImage(imageUrl?: string | null): boolean {
  if (!imageUrl) return true;

  try {
    const { hostname } = new URL(imageUrl);
    return SELF_HOSTED_IMAGE_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

export function publicPodcastImageUrl(
  podcastId: string,
  imageUrl?: string | null
): string {
  return needsSelfHostedImage(imageUrl)
    ? podcastImagePath(podcastId, generateId(imageUrl || podcastId))
    : (imageUrl as string);
}
