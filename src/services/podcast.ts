'use server';

import { parseString } from 'xml2js';

import { XmlItem, XmlResult, Episode } from '@/types/podcast';

import { generateId } from '@/utils/id';

export async function getPodFeed(options?: { fresh?: boolean }): Promise<Episode[]> {
  try {
    const response = await fetch(
      process.env.PODCAST_FEED_URL as string,
      options?.fresh ? { cache: 'no-store' } : {}
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch podcast feed: ${response.status} ${response.statusText}`);
    }
    
    const xml = await response.text();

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
              duration: parseInt(item['itunes:duration']?.[0] || '0'),
              publishedAt: item.pubDate[0]
            };
          });

          resolve(parsedEpisodes);
        } catch (error) {
          reject(error);
        }
      });
    });
  } catch (error) {
    throw error;
  }
}
