'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UsePullToRefreshOptions {
  onRefresh: () => Promise<void>;
  enabled?: boolean;
  threshold?: number;
  maxPull?: number;
}

function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px)').matches;
}

export function usePullToRefresh({
  onRefresh,
  enabled = true,
  threshold = 80,
  maxPull = 140,
}: UsePullToRefreshOptions) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const pullDistanceRef = useRef(0);
  const isRefreshingRef = useRef(false);

  const updatePullDistance = useCallback((value: number) => {
    pullDistanceRef.current = value;
    setPullDistance(value);
  }, []);

  useEffect(() => {
    isRefreshingRef.current = isRefreshing;
  }, [isRefreshing]);

  useEffect(() => {
    if (!enabled) return;

    const handleTouchStart = (event: TouchEvent) => {
      if (!isMobileViewport() || isRefreshingRef.current) return;
      if (window.scrollY > 0) return;

      startYRef.current = event.touches[0].clientY;
      isDraggingRef.current = true;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!isDraggingRef.current || isRefreshingRef.current) return;

      const delta = event.touches[0].clientY - startYRef.current;
      if (delta <= 0) {
        updatePullDistance(0);
        return;
      }

      if (window.scrollY > 0) {
        isDraggingRef.current = false;
        updatePullDistance(0);
        return;
      }

      event.preventDefault();
      updatePullDistance(Math.min(delta * 0.5, maxPull));
    };

    const handleTouchEnd = async () => {
      if (!isDraggingRef.current) return;

      isDraggingRef.current = false;
      const distance = pullDistanceRef.current;

      if (distance < threshold) {
        updatePullDistance(0);
        return;
      }

      setIsRefreshing(true);
      updatePullDistance(threshold);

      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        updatePullDistance(0);
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);
    document.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [enabled, maxPull, onRefresh, threshold, updatePullDistance]);

  return {
    pullDistance,
    isRefreshing,
    isReady: pullDistance >= threshold,
  };
}
