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
    imageUrl:
      'https://megaphone-images.spotifycdn.com/podcasts/4adb4810-6e35-11f0-aab6-435e1b2473fa/image/749d9ceec478a5d865f55bbfaa021532.jpg',
  },
  'RapaduraCast - Podcast de Cinema e Streaming': {
    name: 'RapaduraCast',
    imageUrl:
      'https://d3t3ozftmdmh3i.cloudfront.net/staging/podcast_uploaded_nologo/40231386/40231386-1732316518687-5bf687ab2930a.jpg',
  },
  Scicast: {
    name: 'Scicast',
    imageUrl:
      'https://www.omnycontent.com/d/playlist/f7f86f6a-2fbd-4ac7-ab53-b01900e5d187/29a40f8a-f647-4a82-b434-b03f00cd7866/638fd98e-8c28-49db-9cab-b03f00cd788c/image.jpg?t=1696030987&size=Large',
  },
  'Matando Robôs Gigantes': {
    imageUrl:
      'https://megaphone-images.spotifycdn.com/podcasts/96efe9a4-848f-11ee-b328-c317b0f4e5dc/image/a0c783482d569e17b0f554a3e3dd911d.png',
  },
  'Hipsters Ponto Tech': {
    imageUrl:
      'https://www.hipsters.tech/wp-content/uploads/2021/07/HipstersTech_Logo_Vertical_1.png',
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
