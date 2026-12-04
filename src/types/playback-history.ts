export interface PlaybackHistoryEntry {
  episodeId: string;
  title: string;
  description: string;
  imageUrl: string;
  audioUrl: string;
  duration: number;
  currentTime: number;
  publishedAt: string;
  lastPlayedAt: string;
  podcastName?: string;
  podcastId?: string;
}
