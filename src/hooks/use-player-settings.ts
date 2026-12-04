'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  DEFAULT_SKIP_SECONDS,
  getSkipSeconds,
  PLAYER_SETTINGS_UPDATE_EVENT,
  setSkipSeconds,
  type SkipSecondsOption,
} from '@/utils/player-settings';

export function useSkipSeconds() {
  const [skipSeconds, setSkipSecondsState] = useState<SkipSecondsOption>(
    DEFAULT_SKIP_SECONDS
  );

  const refresh = useCallback(() => {
    setSkipSecondsState(getSkipSeconds());
  }, []);

  useEffect(() => {
    refresh();

    const handleUpdate = () => refresh();
    window.addEventListener(PLAYER_SETTINGS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(PLAYER_SETTINGS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refresh]);

  const updateSkipSeconds = useCallback((seconds: SkipSecondsOption) => {
    setSkipSeconds(seconds);
    setSkipSecondsState(seconds);
  }, []);

  return {
    skipSeconds,
    setSkipSeconds: updateSkipSeconds,
  };
}
