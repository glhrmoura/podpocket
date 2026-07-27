const { readFileSync, writeFileSync } = require('fs');
const { join } = require('path');
const { parseStringPromise } = require('xml2js');

const FILE_PATH = join(process.cwd(), 'data', 'podcasts_rss.json');
const CONCURRENCY = 8;

function stripHtml(value = '') {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function pickChannelMeta(channel = {}) {
  const imageUrl =
    channel['itunes:image']?.[0]?.$?.href ||
    channel.image?.[0]?.url?.[0] ||
    '';

  const author =
    channel['itunes:author']?.[0] ||
    channel.author?.[0] ||
    channel['itunes:owner']?.[0]?.['itunes:name']?.[0] ||
    '';

  const description =
    channel['itunes:summary']?.[0] ||
    channel.description?.[0] ||
    channel['itunes:subtitle']?.[0] ||
    '';

  return {
    imageUrl: typeof imageUrl === 'string' ? imageUrl.trim() : '',
    author: stripHtml(typeof author === 'string' ? author : ''),
    description: stripHtml(typeof description === 'string' ? description : ''),
  };
}

async function fetchChannelMeta(rssUrl) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(rssUrl, {
      signal: controller.signal,
      headers: {
        'user-agent': 'PodPocket/1.0 (+https://github.com/glhrmoura/podpocket)',
        accept: 'application/rss+xml, application/xml, text/xml, */*',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const xml = await response.text();
    const parsed = await parseStringPromise(xml);
    return pickChannelMeta(parsed?.rss?.channel?.[0]);
  } finally {
    clearTimeout(timeout);
  }
}

async function runPool(items, worker) {
  let index = 0;
  const results = new Array(items.length);

  async function next() {
    const current = index;
    index += 1;
    if (current >= items.length) return;
    results[current] = await worker(items[current], current);
    await next();
  }

  const starters = Array.from(
    { length: Math.min(CONCURRENCY, items.length) },
    () => next()
  );
  await Promise.all(starters);
  return results;
}

async function main() {
  const entries = JSON.parse(readFileSync(FILE_PATH, 'utf-8'));
  const withRss = entries.filter((entry) => entry.rss);
  let done = 0;
  let failed = 0;

  await runPool(withRss, async (entry) => {
    try {
      const meta = await fetchChannelMeta(entry.rss);
      entry.imageUrl = meta.imageUrl || entry.imageUrl || '';
      entry.author = meta.author || entry.author || '';
      entry.description = meta.description || entry.description || '';
    } catch (error) {
      failed += 1;
      entry.imageUrl = entry.imageUrl || '';
      entry.author = entry.author || '';
      entry.description = entry.description || '';
      console.error(`[fail] ${entry.title}: ${error.message}`);
    } finally {
      done += 1;
      if (done % 10 === 0 || done === withRss.length) {
        console.log(`[progress] ${done}/${withRss.length}`);
      }
    }
  });

  for (const entry of entries) {
    if (!entry.rss) {
      entry.imageUrl = entry.imageUrl || '';
      entry.author = entry.author || '';
      entry.description = entry.description || '';
    }
  }

  writeFileSync(FILE_PATH, `${JSON.stringify(entries, null, 2)}\n`);
  console.log(`[done] enriched=${withRss.length - failed} failed=${failed}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
