export interface PodcastRssEntry {
  id: number;
  title: string;
  rss: string | null;
  page: string;
  imageUrl?: string | null;
  author?: string | null;
  description?: string | null;
  category?: string | null;
}
