const PODCAST_ADDICT_PREFIX = /^Listen to .+? on Podcast Addict\.\s*/i;

export function cleanPodcastDescription(description?: string | null): string {
  if (!description) return '';
  return description.replace(PODCAST_ADDICT_PREFIX, '').trim();
}
