export interface Episode {
  id: string;
  title: string;
  description: string;
  audioUrl: string;
  imageUrl: string;
  duration: number;
  publishedAt: string;
  podcastName?: string;
  podcastId?: string;
}
