import podcastsRss from '../../data/podcasts_rss.json';

import { PodcastRssEntry } from '@/types/podcastRss';
import { slugify } from '@/utils/slug';

export interface PodcastCatalogItem {
  id: string;
  name: string;
  author: string;
  description: string;
  imageUrl: string;
  rssTitle: string;
}

interface PodcastMetaOverride {
  id?: string;
  name?: string;
  author?: string;
  description?: string;
  imageUrl?: string;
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

function buildPodcastCatalog(entries: PodcastRssEntry[]): PodcastCatalogItem[] {
  const usedIds = new Set<string>();

  return entries
    .filter((entry) => Boolean(entry.rss))
    .map((entry) => {
      const meta = PODCAST_META_BY_TITLE[entry.title] || {};
      let id = meta.id || slugify(entry.title) || `podcast-${entry.n}`;

      if (usedIds.has(id)) {
        id = `${id}-${entry.n}`;
      }

      usedIds.add(id);

      return {
        id,
        name: meta.name || entry.title,
        author: meta.author || entry.author || '',
        description: meta.description || entry.description || '',
        imageUrl: meta.imageUrl || entry.imageUrl || '',
        rssTitle: entry.title,
      };
    });
}

export const PODCASTS: PodcastCatalogItem[] = buildPodcastCatalog(
  podcastsRss as PodcastRssEntry[]
);

export function getPodcastById(id: string): PodcastCatalogItem | undefined {
  return PODCASTS.find((podcast) => podcast.id === id);
}

export function getPodcastIds(): string[] {
  return PODCASTS.map((podcast) => podcast.id);
}
