import { readFileSync } from 'fs';
import { join } from 'path';

import { PodcastRssEntry } from '@/types/podcastRss';

const DATA_PATH = join(process.cwd(), 'data', 'podcasts-rss.json');

let cachedEntries: PodcastRssEntry[] | null = null;

export function readPodcastsRss(): PodcastRssEntry[] {
  if (cachedEntries) {
    return cachedEntries;
  }

  cachedEntries = JSON.parse(readFileSync(DATA_PATH, 'utf-8')) as PodcastRssEntry[];
  return cachedEntries;
}
