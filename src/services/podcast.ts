'use server';

import { parseString } from 'xml2js';

import { XmlItem, XmlResult, Episode } from '@/types/podcast';
import { getPodcastIds } from '@/constants/podcasts';

import { generateId } from '@/utils/id';
import { parseDuration } from '@/utils/duration';

const FEED_URLS: Record<string, string> = {
  nerdcast: process.env.PODCAST_FEED_URL as string,
  rapaduracast:
    process.env.RAPADURA_CAST_FEED_URL ||
    'https://anchor.fm/s/f064cfa8/podcast/rss',
};

function getFeedUrl(feedId: string): string {
  const feedUrl = FEED_URLS[feedId];

  if (!feedUrl) {
    throw new Error(`Unknown podcast feed: ${feedId}`);
  }

  return feedUrl;
}

function parseEpisodes(xml: string): Promise<Episode[]> {
  return new Promise((resolve, reject) => {
    parseString(xml, (err: Error | null, result: XmlResult) => {
      if (err) {
        console.error('Error parsing XML:', err);
        return reject(err);
      }

      try {
        const items = result.rss.channel[0].item;
        const parsedEpisodes = items.map((item: XmlItem) => {
          const audioUrl = item.enclosure[0].$.url;

          return {
            id: generateId(item.title[0]),
            title: item.title[0],
            description: item.description[0],
            audioUrl,
            imageUrl: item['itunes:image']?.[0]?.$.href || '',
            duration: parseDuration(item['itunes:duration']?.[0]),
            publishedAt: item.pubDate[0],
          };
        });

        resolve(parsedEpisodes);
      } catch (error) {
        reject(error);
      }
    });
  });
}

export async function getPodFeed(
  feedId: string,
  options?: { fresh?: boolean }
): Promise<Episode[]> {
  try {
    const response = await fetch(getFeedUrl(feedId), {
      ...(options?.fresh ? { cache: 'no-store' } : {}),
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch podcast feed: ${response.status} ${response.statusText}`
      );
    }

    const xml = await response.text();
    return parseEpisodes(xml);
  } catch (error) {
    throw error;
  }
}

export async function getAllPodFeeds(options?: {
  fresh?: boolean;
}): Promise<Episode[]> {
  const feedIds = getPodcastIds();
  const feeds = await Promise.all(
    feedIds.map((feedId) => getPodFeed(feedId, options))
  );

  return feeds.flat();
}
