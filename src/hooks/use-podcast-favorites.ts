'use client';

import { useCallback, useEffect, useState } from 'react';

import { PodcastFavoriteEntry } from '@/types/podcastFavorites';
import {
  getPodcastFavorites,
  isPodcastFavorite,
} from '@/utils/podcastFavorites';

export function usePodcastFavorites() {
  const [favorites, setFavorites] = useState<PodcastFavoriteEntry[]>([]);

  const refresh = useCallback(() => {
    setFavorites(getPodcastFavorites());
  }, []);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('podcast-favorites-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('podcast-favorites-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return favorites;
}

export function useIsPodcastFavorite(podcastId: string) {
  const [favorited, setFavorited] = useState(false);

  const refresh = useCallback(() => {
    setFavorited(isPodcastFavorite(podcastId));
  }, [podcastId]);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('podcast-favorites-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('podcast-favorites-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return favorited;
}
