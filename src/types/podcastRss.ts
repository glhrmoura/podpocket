export interface PodcastRssEntry {
  id: string;
  title: string;
  rss: string | null;
  page: string;
  imageUrl?: string | null;
  author?: string | null;
  description?: string | null;
  category?: string | null;
}
