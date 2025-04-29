export interface XmlItem {
  guid: Array<{ _: string }>;
  title: string[];
  description: string[];
  enclosure: Array<{ $: { url: string } }>;
  'itunes:image'?: Array<{ $: { href: string } }>;
  'itunes:duration'?: string[];
  pubDate: string[];
}

export interface XmlResult {
  rss: {
    channel: Array<{
      item: XmlItem[];
    }>;
  };
}

export interface Episode {
  id: string;
  title: string;
  description: string;
  audioUrl: string;
  imageUrl: string;
  duration: number;
  publishedAt: string;
} 