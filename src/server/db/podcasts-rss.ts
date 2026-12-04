import { readFileSync } from 'fs';
import { join } from 'path';

import { PodcastRssEntry } from '@/types/podcast-rss';

const DATA_PATH = join(process.cwd(), 'data', 'podcasts.json');

let cachedEntries: PodcastRssEntry[] | null = null;

export function readPodcastsRss(): PodcastRssEntry[] {
  if (cachedEntries) {
    return cachedEntries;
  }

  cachedEntries = JSON.parse(readFileSync(DATA_PATH, 'utf-8')) as PodcastRssEntry[];
  return cachedEntries;
}

const FEED_IMAGES_PATH = join(process.cwd(), 'data', 'feed-images.json');

let cachedFeedImages: Record<string, string> | null = null;

export function readFeedImages(): Record<string, string> {
  if (cachedFeedImages) {
    return cachedFeedImages;
  }

  try {
    cachedFeedImages = JSON.parse(
      readFileSync(FEED_IMAGES_PATH, 'utf-8')
    ) as Record<string, string>;
  } catch {
    cachedFeedImages = {};
  }

  return cachedFeedImages;
}
