import { Episode } from '@/types/episode';
import { PlaybackHistoryEntry } from '@/types/playback-history';

const STORAGE_KEY = 'playbackHistory';

export function getPlaybackHistory(): PlaybackHistoryEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as PlaybackHistoryEntry[];
    return parsed.sort(
      (a, b) => new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function upsertPlaybackEntry(episode: Episode, currentTime: number) {
  if (typeof window === 'undefined') return;

  const history = getPlaybackHistory();
  const now = new Date().toISOString();
  const existingIndex = history.findIndex((entry) => entry.episodeId === episode.id);
  const entry: PlaybackHistoryEntry = {
    episodeId: episode.id,
    title: episode.title,
    description: episode.description,
    imageUrl: episode.imageUrl,
    audioUrl: episode.audioUrl,
    duration: episode.duration || 0,
    currentTime,
    publishedAt: episode.publishedAt,
    lastPlayedAt: now,
    podcastName: episode.podcastName,
    podcastId: episode.podcastId,
  };

  if (existingIndex >= 0) {
    history[existingIndex] = entry;
  } else {
    history.unshift(entry);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  window.dispatchEvent(new Event('playback-history-updated'));
}

export function removePlaybackEntry(episodeId: string) {
  if (typeof window === 'undefined') return;

  const history = getPlaybackHistory().filter((entry) => entry.episodeId !== episodeId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  window.dispatchEvent(new Event('playback-history-updated'));
}
