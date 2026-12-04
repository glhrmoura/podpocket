'use client';

import { useCallback, useEffect, useState } from 'react';

import { WatchLaterEntry } from '@/types/watch-later';
import { getWatchLater, isWatchLater } from '@/utils/watch-later';

export function useWatchLater() {
  const [entries, setEntries] = useState<WatchLaterEntry[]>([]);

  const refresh = useCallback(() => {
    setEntries(getWatchLater());
  }, []);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('watch-later-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('watch-later-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return entries;
}

export function useIsWatchLater(episodeId: string) {
  const [saved, setSaved] = useState(false);

  const refresh = useCallback(() => {
    setSaved(isWatchLater(episodeId));
  }, [episodeId]);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('watch-later-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('watch-later-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return saved;
}
