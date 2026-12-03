const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const PODCASTS_PATH = path.join(DATA_DIR, 'podcasts.json');
const OUTPUT_PATH = path.join(DATA_DIR, 'feed-images.json');
const CONCURRENCY = 6;
const TIMEOUT_MS = 20000;
const RETRY_TIMEOUT_MS = 60000;
const MAX_HEAD_BYTES = 256 * 1024;
const SELF_HOSTED_HOSTS = ['podcastaddict.com'];

function needsFeedImage(imageUrl) {
  if (!imageUrl) return true;
  try {
    const { hostname } = new URL(imageUrl);
    return SELF_HOSTED_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractChannelImage(head) {
  const channel = head.split(/<item[\s>]/i)[0];
  const itunes = channel.match(/<itunes:image[^>]*href\s*=\s*["']([^"']+)["']/i);
  if (itunes) return decodeEntities(itunes[1].trim());

  const image = channel.match(
    /<image[\s>][\s\S]*?<url>\s*(?:<!\[CDATA\[)?\s*([^<\]]+?)\s*(?:\]\]>)?\s*<\/url>/i
  );
  return image ? decodeEntities(image[1].trim()) : '';
}

async function readFeedHead(url, timeout) {
  const response = await fetch(url, {
    headers: { accept: 'application/rss+xml, application/xml, text/xml, */*' },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok || !response.body) {
    throw new Error(`HTTP ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let head = '';

  while (head.length < MAX_HEAD_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    head += decoder.decode(value, { stream: true });
    if (/<item[\s>]/i.test(head)) break;
  }

  await reader.cancel().catch(() => undefined);
  return head;
}

async function main() {
  const podcasts = JSON.parse(fs.readFileSync(PODCASTS_PATH, 'utf-8'));
  const previous = fs.existsSync(OUTPUT_PATH)
    ? JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf-8'))
    : {};
  const targets = podcasts.filter(
    (podcast) => podcast.rss && needsFeedImage(podcast.imageUrl)
  );
  const result = {};

  async function resolve(podcast, timeout) {
    try {
      const image = extractChannelImage(await readFeedHead(podcast.rss, timeout));
      if (image && !needsFeedImage(image)) result[podcast.id] = image;
    } catch {}
  }

  let cursor = 0;
  async function worker() {
    while (cursor < targets.length) {
      await resolve(targets[cursor++], TIMEOUT_MS);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  for (const podcast of targets.filter((item) => !result[item.id])) {
    await resolve(podcast, RETRY_TIMEOUT_MS);
  }

  let failed = 0;
  for (const podcast of targets) {
    if (result[podcast.id]) continue;
    if (previous[podcast.id]) result[podcast.id] = previous[podcast.id];
    else failed++;
  }

  const sorted = Object.fromEntries(
    Object.entries(result).sort(([a], [b]) => a.localeCompare(b))
  );
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(
    `${Object.keys(sorted).length} of ${targets.length} feed images saved, ${failed} without image`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
