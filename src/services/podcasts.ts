import { PodcastCatalogItem } from '@/types/podcast-catalog';

export async function fetchPodcasts(): Promise<PodcastCatalogItem[]> {
  const response = await fetch('/api/podcasts', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch podcasts');
  }

  return response.json();
}

export async function fetchPodcastById(
  feedId: string
): Promise<PodcastCatalogItem> {
  const response = await fetch(`/api/podcasts/${feedId}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch podcast');
  }

  return response.json();
}
