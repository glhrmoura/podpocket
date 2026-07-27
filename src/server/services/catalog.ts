import { slugify } from '@/utils/slug';
import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { PodcastRssEntry } from '@/types/podcastRss';
import { readPodcastsRss } from '@/server/db/podcasts-rss';

interface PodcastMetaOverride {
  id?: string;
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
    id: 'nerdcast',
    name: 'NerdCast',
  },
  'RapaduraCast - Podcast de Cinema e Streaming': {
    id: 'rapaduracast',
    name: 'RapaduraCast',
  },
  Scicast: {
    id: 'scicast',
    name: 'Scicast',
  },
};

let cachedCatalog: PodcastCatalogRecord[] | null = null;

function buildPodcastCatalog(entries: PodcastRssEntry[]): PodcastCatalogRecord[] {
  const usedIds = new Set<string>();

  return entries
    .filter((entry) => Boolean(entry.rss))
    .map((entry) => {
      const meta = PODCAST_META_BY_TITLE[entry.title] || {};
      let id = meta.id || slugify(entry.title) || `podcast-${entry.id}`;

      if (usedIds.has(id)) {
        id = `${id}-${entry.id}`;
      }

      usedIds.add(id);

      return {
        id,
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
  const record = getCatalogRecords().find((podcast) => podcast.id === feedId);

  if (!record) {
    throw new Error(`Unknown podcast feed: ${feedId}`);
  }

  const entry = readPodcastsRss().find((item) => item.title === record.rssTitle);

  if (!entry?.rss) {
    throw new Error(`RSS URL not found for podcast: ${feedId}`);
  }

  return entry.rss;
}
