import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { PodcastRssEntry } from '@/types/podcastRss';
import { readPodcastsRss } from '@/server/db/podcasts-rss';

interface PodcastMetaOverride {
  name?: string;
  author?: string;
  description?: string;
  imageUrl?: string;
}

interface PodcastCatalogRecord extends PodcastCatalogItem {
  rssTitle: string;
}

const PODCAST_META_BY_TITLE: Record<string, PodcastMetaOverride> = {
  NerdCast: {
    name: 'NerdCast',
  },
  'RapaduraCast - Podcast de Cinema e Streaming': {
    name: 'RapaduraCast',
  },
  Scicast: {
    name: 'Scicast',
  },
};

let cachedCatalog: PodcastCatalogRecord[] | null = null;

function buildPodcastCatalog(entries: PodcastRssEntry[]): PodcastCatalogRecord[] {
  return entries
    .filter((entry) => Boolean(entry.rss))
    .map((entry) => {
      const meta = PODCAST_META_BY_TITLE[entry.title] || {};

      return {
        id: entry.id,
        name: meta.name || entry.title,
        author: meta.author || entry.author || '',
        description: meta.description || entry.description || '',
        imageUrl: meta.imageUrl || entry.imageUrl || '',
        category: entry.category || '',
        rssTitle: entry.title,
      };
    });
}

function getCatalogRecords(): PodcastCatalogRecord[] {
  if (!cachedCatalog) {
    cachedCatalog = buildPodcastCatalog(readPodcastsRss());
  }

  return cachedCatalog;
}

function toPublicItem(record: PodcastCatalogRecord): PodcastCatalogItem {
  return {
    id: record.id,
    name: record.name,
    author: record.author,
    description: record.description,
    imageUrl: record.imageUrl,
    category: record.category,
  };
}

export function listPodcasts(): PodcastCatalogItem[] {
  return getCatalogRecords().map(toPublicItem);
}

export function getPodcastById(id: string): PodcastCatalogItem | undefined {
  const record = getCatalogRecords().find((podcast) => podcast.id === id);
  return record ? toPublicItem(record) : undefined;
}

export function getFeedUrlByPodcastId(feedId: string): string {
  const entry = readPodcastsRss().find((item) => item.id === feedId);

  if (!entry?.rss) {
    throw new Error(`RSS URL not found for podcast: ${feedId}`);
  }

  return entry.rss;
}
