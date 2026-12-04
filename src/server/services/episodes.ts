import { parseString } from 'xml2js';
import { unstable_cache } from 'next/cache';

import { Episode } from '@/types/episode';
import { XmlItem, XmlResult } from '@/types/podcast';
import { generateId } from '@/utils/id';
import { parseDuration } from '@/utils/duration';
import { getFeedUrlByPodcastId } from '@/server/services/catalog';

function firstText(value?: string[]): string {
  return value?.[0]?.toString?.() || '';
}

function getAudioUrl(item: XmlItem): string {
  const enclosureUrl = item.enclosure?.find((entry) => entry?.$?.url)?.$?.url;
  if (enclosureUrl) return enclosureUrl;

  const mediaUrl = item['media:content']?.find((entry) => {
    const type = entry?.$?.type || '';
    return entry?.$?.url && (!type || type.startsWith('audio'));
  })?.$?.url;

  return mediaUrl || '';
}

function getDescription(item: XmlItem): string {
  return (
    firstText(item.description) ||
    firstText(item['content:encoded']) ||
    firstText(item['itunes:summary']) ||
    ''
  );
}

function getChannelImage(channel?: {
  'itunes:image'?: Array<{ $: { href?: string } }>;
  image?: Array<{ url?: string[] }>;
}): string {
  return (
    channel?.['itunes:image']?.[0]?.$?.href ||
    firstText(channel?.image?.[0]?.url) ||
    ''
  );
}

function parseEpisode(item: XmlItem, channelImage: string): Episode | null {
  const title = firstText(item.title).trim();
  const audioUrl = getAudioUrl(item);

  if (!title || !audioUrl) {
    return null;
  }

  return {
    id: generateId(title),
    title,
    description: getDescription(item),
    audioUrl,
    imageUrl: item['itunes:image']?.[0]?.$?.href || channelImage,
    duration: parseDuration(firstText(item['itunes:duration'])),
    publishedAt: firstText(item.pubDate),
  };
}

function parseEpisodes(xml: string): Promise<Episode[]> {
  return new Promise((resolve, reject) => {
    parseString(xml, (err: Error | null, result: XmlResult) => {
      if (err) {
        console.error('Error parsing XML:', err);
        return reject(err);
      }

      try {
        const channel = result?.rss?.channel?.[0];
        const channelImage = getChannelImage(channel);
        const items = channel?.item || [];
        const parsedEpisodes = items
          .map((item) => parseEpisode(item, channelImage))
          .filter((episode): episode is Episode => Boolean(episode));

        resolve(parsedEpisodes);
      } catch (error) {
        reject(error);
      }
    });
  });
}

function parseChannelImage(xml: string): Promise<string> {
  return new Promise((resolve, reject) => {
    parseString(xml, (err: Error | null, result: XmlResult) => {
      if (err) return reject(err);
      resolve(getChannelImage(result?.rss?.channel?.[0]));
    });
  });
}

export async function getPodcastFeedImageUrl(feedId: string): Promise<string> {
  const response = await fetch(getFeedUrlByPodcastId(feedId), {
    next: { revalidate: 86400 },
    headers: {
      accept: 'application/rss+xml, application/xml, text/xml, */*',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch podcast feed: ${response.status} ${response.statusText}`
    );
  }

  return parseChannelImage(await response.text());
}

export async function listEpisodesByPodcastId(
  feedId: string,
  options?: { fresh?: boolean }
): Promise<Episode[]> {
  const response = await fetch(getFeedUrlByPodcastId(feedId), {
    ...(options?.fresh ? { cache: 'no-store' } : {}),
    headers: {
      accept: 'application/rss+xml, application/xml, text/xml, */*',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch podcast feed: ${response.status} ${response.statusText}`
    );
  }

  const xml = await response.text();
  const episodes = await parseEpisodes(xml);
  return episodes.map((episode) => ({
    ...episode,
    podcastId: feedId,
  }));
}

const EPISODE_IMAGES_REVALIDATE_SECONDS = 3600;

const readEpisodeImages = unstable_cache(
  async (feedId: string): Promise<Record<string, string>> => {
    const episodes = await listEpisodesByPodcastId(feedId);
    return Object.fromEntries(
      episodes.map((episode) => [episode.id, episode.imageUrl || ''])
    );
  },
  ['episode-images'],
  { revalidate: EPISODE_IMAGES_REVALIDATE_SECONDS }
);

export async function getEpisodeImageUrl(
  feedId: string,
  episodeId: string
): Promise<string> {
  const images = await readEpisodeImages(feedId);
  if (episodeId in images) return images[episodeId];

  const episodes = await listEpisodesByPodcastId(feedId);
  return episodes.find((episode) => episode.id === episodeId)?.imageUrl || '';
}
