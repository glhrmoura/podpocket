import { generateId } from '@/utils/id';

export const EPISODE_IMAGE_WIDTHS = [128, 256, 320, 384, 512, 768] as const;

export const CATALOG_GRID_SIZES =
  '(max-width: 767px) calc(50vw - 24px), (max-width: 1023px) 310px, (max-width: 1279px) 290px, 270px';

const CARD_IMAGE_WIDTHS = [256, 320, 384, 512] as const;

const EPISODE_IMAGE_PATH =
  /^\/api\/podcasts\/[^/]+\/episodes\/[^/]+\/image(\?|$)/;

export function episodeImagePath(
  podcastId: string,
  episodeId: string,
  imageUrl: string
): string {
  return `/api/podcasts/${encodeURIComponent(podcastId)}/episodes/${encodeURIComponent(episodeId)}/image?v=${generateId(imageUrl)}`;
}

export function episodeImageUrl(
  podcastId: string,
  episodeId: string,
  imageUrl: string,
  width: number
): string {
  const version = generateId(imageUrl);
  return `/api/podcasts/${encodeURIComponent(podcastId)}/episodes/${encodeURIComponent(episodeId)}/image?w=${width}&v=${version}`;
}

export function episodeImageSrcSet(
  podcastId: string,
  episodeId: string,
  imageUrl: string
): string {
  return CARD_IMAGE_WIDTHS.map(
    (width) =>
      `${episodeImageUrl(podcastId, episodeId, imageUrl, width)} ${width}w`
  ).join(', ');
}

export function isEpisodeImagePath(src: string): boolean {
  return EPISODE_IMAGE_PATH.test(src);
}

export function episodeImageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  const size =
    EPISODE_IMAGE_WIDTHS.find((item) => item >= width) ??
    EPISODE_IMAGE_WIDTHS[EPISODE_IMAGE_WIDTHS.length - 1];
  return `${src}${src.includes('?') ? '&' : '?'}w=${size}`;
}

export function resizedEpisodeImage(entry: {
  podcastId?: string;
  episodeId?: string;
  imageUrl?: string | null;
}): string | null {
  if (!entry.imageUrl) return null;
  if (!entry.podcastId || !entry.episodeId) return entry.imageUrl;
  return episodeImagePath(entry.podcastId, entry.episodeId, entry.imageUrl);
}
