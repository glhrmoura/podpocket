'use client';

import { useEffect, useState } from 'react';

import { Episode } from '@/types/episode';

const cache = new Map<string, string>();

export function useEpisodeDescription(episode: Episode | null) {
  const key =
    episode && !episode.description && episode.podcastId
      ? `${encodeURIComponent(episode.podcastId)}/episodes/${encodeURIComponent(episode.id)}`
      : null;
  const [loaded, setLoaded] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!key || cache.has(key)) return;

    let cancelled = false;
    fetch(`/api/podcasts/${key}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { description?: string } | null) => {
        const description = data?.description || '';
        cache.set(key, description);
        if (!cancelled)
          setLoaded((current) => ({ ...current, [key]: description }));
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [key]);

  if (!episode) return '';
  if (!key) return episode.description;
  return cache.get(key) ?? loaded[key] ?? '';
}
