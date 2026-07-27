export interface PodcastRssEntry {
  n: number;
  title: string;
  rss: string | null;
  page: string;
  imageUrl?: string;
  author?: string;
  description?: string;
}
