import { Episode } from '@/types/episode';

export async function fetchPodcastEpisodes(
  feedId: string,
  options?: { fresh?: boolean }
): Promise<Episode[]> {
  const query = options?.fresh ? '?fresh=1' : '';
  const response = await fetch(`/api/podcasts/${feedId}/episodes${query}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch episodes');
  }

  return response.json();
}
