import { Episode } from '@/types/episode';
import { WatchLaterEntry } from '@/types/watch-later';

const STORAGE_KEY = 'watchLater';
const UPDATE_EVENT = 'watch-later-updated';

function emitUpdate() {
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function getWatchLater(): WatchLaterEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as WatchLaterEntry[];
    return parsed.sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function isWatchLater(episodeId: string): boolean {
  return getWatchLater().some((entry) => entry.episodeId === episodeId);
}

export function addWatchLater(episode: Episode) {
  if (typeof window === 'undefined') return;

  const list = getWatchLater();
  if (list.some((entry) => entry.episodeId === episode.id)) return;

  const entry: WatchLaterEntry = {
    episodeId: episode.id,
    title: episode.title,
    description: episode.description,
    imageUrl: episode.imageUrl,
    audioUrl: episode.audioUrl,
    duration: episode.duration || 0,
    publishedAt: episode.publishedAt,
    podcastName: episode.podcastName,
    podcastId: episode.podcastId,
    savedAt: new Date().toISOString(),
  };

  list.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  emitUpdate();
}

export function removeWatchLater(episodeId: string) {
  if (typeof window === 'undefined') return;

  const list = getWatchLater().filter((entry) => entry.episodeId !== episodeId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  emitUpdate();
}

export function toggleWatchLater(episode: Episode): boolean {
  if (isWatchLater(episode.id)) {
    removeWatchLater(episode.id);
    return false;
  }

  addWatchLater(episode);
  return true;
}
