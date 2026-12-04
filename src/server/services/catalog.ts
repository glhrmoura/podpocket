import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { PodcastRssEntry } from '@/types/podcast-rss';
import { readPodcastsRss } from '@/server/db/podcasts-rss';
import { publicPodcastImageUrl } from '@/utils/podcast-image';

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
      'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/4c/7a/65/4c7a6515-85e9-cf2a-5342-5f11cfce9a0f/mza_17837230665868506995.jpg/1200x1200bb.jpg',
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
      'https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/80/76/d2/8076d2be-5aae-acad-d877-05220f19cf56/mza_5884006794877581480.jpg/1200x1200bb.jpg',
  },
  'Hipsters Ponto Tech': {
    imageUrl:
      'https://www.hipsters.tech/wp-content/uploads/2021/07/HipstersTech_Logo_Vertical_1.png',
  },
};

let cachedCatalog: PodcastCatalogRecord[] | null = null;

function buildPodcastCatalog(
  entries: PodcastRssEntry[]
): PodcastCatalogRecord[] {
  return entries
    .filter((entry) => Boolean(entry.rss))
    .map((entry) => {
      const meta = PODCAST_META_BY_TITLE[entry.title] || {};

      return {
        id: entry.id,
        name: meta.name || entry.title,
        author: meta.author || entry.author || '',
        description: meta.description || entry.description || '',
        imageUrl: publicPodcastImageUrl(
          entry.id,
          meta.imageUrl || entry.imageUrl
        ),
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

export function getPodcastSourceImageUrl(id: string): string {
  const entry = readPodcastsRss().find((item) => item.id === id);
  if (!entry) return '';

  return PODCAST_META_BY_TITLE[entry.title]?.imageUrl || entry.imageUrl || '';
}

export function getFeedUrlByPodcastId(feedId: string): string {
  const entry = readPodcastsRss().find((item) => item.id === feedId);

  if (!entry?.rss) {
    throw new Error(`RSS URL not found for podcast: ${feedId}`);
  }

  return entry.rss;
}
