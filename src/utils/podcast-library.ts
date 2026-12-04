import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { PodcastLibraryEntry } from '@/types/podcast-library';
import { publicPodcastImageUrl } from '@/utils/podcast-image';

const STORAGE_KEY = 'podcastLibrary';
const LEGACY_STORAGE_KEY = 'podcastFavorites';
const UPDATE_EVENT = 'podcast-library-updated';

function emitUpdate() {
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

function normalizeEntry(
  entry: PodcastLibraryEntry & { favoritedAt?: string }
): PodcastLibraryEntry {
  return {
    id: entry.id,
    name: entry.name,
    author: entry.author,
    description: entry.description,
    imageUrl: entry.imageUrl.startsWith('/')
      ? entry.imageUrl
      : publicPodcastImageUrl(entry.id, entry.imageUrl),
    category: entry.category,
    savedAt: entry.savedAt || entry.favoritedAt || new Date().toISOString(),
  };
}

function readStoredEntries(): PodcastLibraryEntry[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored) as Array<
      PodcastLibraryEntry & { favoritedAt?: string }
    >;
    return parsed.map(normalizeEntry);
  }

  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!legacy) return [];

  const parsed = JSON.parse(legacy) as Array<
    PodcastLibraryEntry & { favoritedAt?: string }
  >;
  const migrated = parsed.map(normalizeEntry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
  localStorage.removeItem(LEGACY_STORAGE_KEY);
  return migrated;
}

export function getPodcastLibrary(): PodcastLibraryEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    return readStoredEntries().sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function isInPodcastLibrary(podcastId: string): boolean {
  return getPodcastLibrary().some((entry) => entry.id === podcastId);
}

export function addToPodcastLibrary(podcast: PodcastCatalogItem) {
  if (typeof window === 'undefined') return;

  const library = getPodcastLibrary();
  if (library.some((entry) => entry.id === podcast.id)) return;

  const entry: PodcastLibraryEntry = {
    id: podcast.id,
    name: podcast.name,
    author: podcast.author,
    description: podcast.description,
    imageUrl: podcast.imageUrl,
    category: podcast.category,
    savedAt: new Date().toISOString(),
  };

  library.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
  emitUpdate();
}

export function removeFromPodcastLibrary(podcastId: string) {
  if (typeof window === 'undefined') return;

  const library = getPodcastLibrary().filter((entry) => entry.id !== podcastId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
  emitUpdate();
}

export function togglePodcastLibrary(podcast: PodcastCatalogItem): boolean {
  if (isInPodcastLibrary(podcast.id)) {
    removeFromPodcastLibrary(podcast.id);
    return false;
  }

  addToPodcastLibrary(podcast);
  return true;
}
