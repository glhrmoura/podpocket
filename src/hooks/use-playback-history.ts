'use client';

import { useCallback, useEffect, useState } from 'react';

import { PlaybackHistoryEntry } from '@/types/playback-history';
import { getPlaybackHistory } from '@/utils/playback-history';

export function usePlaybackHistory() {
  const [history, setHistory] = useState<PlaybackHistoryEntry[]>([]);

  const refresh = useCallback(() => {
    setHistory(getPlaybackHistory());
  }, []);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener('playback-history-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('playback-history-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  return history;
}
