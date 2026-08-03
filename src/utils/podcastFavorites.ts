import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { PodcastFavoriteEntry } from '@/types/podcastFavorites';

const STORAGE_KEY = 'podcastFavorites';
const UPDATE_EVENT = 'podcast-favorites-updated';

function emitUpdate() {
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function getPodcastFavorites(): PodcastFavoriteEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as PodcastFavoriteEntry[];
    return parsed.sort(
      (a, b) =>
        new Date(b.favoritedAt).getTime() - new Date(a.favoritedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function isPodcastFavorite(podcastId: string): boolean {
  return getPodcastFavorites().some((entry) => entry.id === podcastId);
}

export function addPodcastFavorite(podcast: PodcastCatalogItem) {
  if (typeof window === 'undefined') return;

  const favorites = getPodcastFavorites();
  if (favorites.some((entry) => entry.id === podcast.id)) return;

  const entry: PodcastFavoriteEntry = {
    id: podcast.id,
    name: podcast.name,
    author: podcast.author,
    description: podcast.description,
    imageUrl: podcast.imageUrl,
    category: podcast.category,
    favoritedAt: new Date().toISOString(),
  };

  favorites.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  emitUpdate();
}

export function removePodcastFavorite(podcastId: string) {
  if (typeof window === 'undefined') return;

  const favorites = getPodcastFavorites().filter(
    (entry) => entry.id !== podcastId
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  emitUpdate();
}

export function togglePodcastFavorite(podcast: PodcastCatalogItem): boolean {
  if (isPodcastFavorite(podcast.id)) {
    removePodcastFavorite(podcast.id);
    return false;
  }

  addPodcastFavorite(podcast);
  return true;
}
