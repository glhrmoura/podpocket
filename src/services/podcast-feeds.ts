import { readFileSync } from 'fs';
import { join } from 'path';

import { getPodcastById } from '@/constants/podcasts';
import { PodcastRssEntry } from '@/types/podcastRss';

let cachedEntries: PodcastRssEntry[] | null = null;

function loadPodcastRssEntries(): PodcastRssEntry[] {
  if (cachedEntries) {
    return cachedEntries;
  }

  const filePath = join(process.cwd(), 'data', 'podcasts_rss.json');
  cachedEntries = JSON.parse(
    readFileSync(filePath, 'utf-8')
  ) as PodcastRssEntry[];

  return cachedEntries;
}

export function getFeedUrlByPodcastId(feedId: string): string {
  const podcast = getPodcastById(feedId);

  if (!podcast) {
    throw new Error(`Unknown podcast feed: ${feedId}`);
  }

  const entry = loadPodcastRssEntries().find(
    (item) => item.title === podcast.rssTitle
  );

  if (!entry?.rss) {
    throw new Error(`RSS URL not found for podcast: ${feedId}`);
  }

  return entry.rss;
}
