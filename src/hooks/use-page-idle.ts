'use client';

import { useEffect, useState } from 'react';

import { isPageIdle, whenPageIdle } from '@/utils/idle';

export function usePageIdle(): boolean {
  const [idle, setIdle] = useState(isPageIdle);

  useEffect(() => {
    if (idle) return;

    let cancelled = false;
    void whenPageIdle().then(() => {
      if (!cancelled) setIdle(true);
    });

    return () => {
      cancelled = true;
    };
  }, [idle]);

  return idle;
}
