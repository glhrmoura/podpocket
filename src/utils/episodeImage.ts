import { generateId } from '@/utils/id';

export const EPISODE_IMAGE_WIDTHS = [256, 384, 512] as const;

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
  return EPISODE_IMAGE_WIDTHS.map(
    (width) =>
      `${episodeImageUrl(podcastId, episodeId, imageUrl, width)} ${width}w`
  ).join(', ');
}
