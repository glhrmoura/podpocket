'use client';

import { useEffect } from 'react';

import { useTheme } from '@/contexts/theme-context';

export function AppSplashDismiss() {
  const { ready } = useTheme();

  useEffect(() => {
    const splash = document.getElementById('app-splash');
    if (!splash) return;

    if (
      !window.matchMedia('(max-width: 768px) and (display-mode: standalone)')
        .matches
    ) {
      splash.remove();
      return;
    }

    if (!ready) return;

    splash.classList.add('is-hidden');
    const timeout = window.setTimeout(() => splash.remove(), 200);
    return () => window.clearTimeout(timeout);
  }, [ready]);

  return null;
}
