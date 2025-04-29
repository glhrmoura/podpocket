'use server';

import { parseString } from 'xml2js';

import { XmlItem, XmlResult, Episode } from '@/types/podcast';

import { generateId } from '@/utils/id';

export async function getPodFeed(): Promise<Episode[]> {
  const response = await fetch(process.env.PODCAST_FEED_URL as string);
  const xml = await response.text();

  return new Promise((resolve, reject) => {
    parseString(xml, (err: Error | null, result: XmlResult) => {
      if (err) return reject(err);

      const items = result.rss.channel[0].item;
      const parsedEpisodes = items.map((item: XmlItem) => ({
        id: generateId(item.title[0]),
        title: item.title[0],
        description: item.description[0],
        audioUrl: item.enclosure[0].$.url,
        imageUrl: item['itunes:image']?.[0]?.$.href || '',
        duration: parseInt(item['itunes:duration']?.[0] || '0'),
        publishedAt: item.pubDate[0]
      }));

      resolve(parsedEpisodes);
    });
  });
}
