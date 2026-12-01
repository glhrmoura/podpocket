'use client';

import { useEffect, useRef, useState } from 'react';

import { whenPageIdle } from '@/utils/idle';

export function useNearViewport<T extends Element>(rootMargin = '200px 0px') {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || near) return;

    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }

    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void whenPageIdle().then(() => {
          if (!cancelled) setNear(true);
        });
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [near, rootMargin]);

  return [ref, near] as const;
}
