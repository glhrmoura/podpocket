'use client';

import { useCallback, useEffect, useState } from 'react';

import { PodcastLibraryEntry } from '@/types/podcast-library';
import {
  getPodcastLibrary,
  isInPodcastLibrary,
} from '@/utils/podcast-library';

export function usePodcastLibrary() {
  const [library, setLibrary] = useState<PodcastLibraryEntry[]>([]);

  const refresh = useCallback(() => {
    setLibrary(getPodcastLibrary());
  }, []);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('podcast-library-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('podcast-library-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return library;
}

export function useIsInPodcastLibrary(podcastId: string) {
  const [saved, setSaved] = useState(false);

  const refresh = useCallback(() => {
    setSaved(isInPodcastLibrary(podcastId));
  }, [podcastId]);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('podcast-library-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('podcast-library-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return saved;
}
