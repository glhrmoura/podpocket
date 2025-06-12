'use client';

import { initializeApp } from 'firebase/app';
import { getAnalytics, logEvent, Analytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let app;
let analytics: Analytics | undefined;

if (typeof window !== 'undefined') {
  app = initializeApp(firebaseConfig);
  analytics = getAnalytics(app);
}

export const trackPageView = (page: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'page_view', {
    page_path: page,
    page_title: document.title,
  });
};

export const trackPlay = (episodeTitle: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'play', {
    episode_title: episodeTitle,
  });
};

export const trackPause = (episodeTitle: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'pause', {
    episode_title: episodeTitle,
  });
};

export const trackSeek = (episodeTitle: string, seekTime: number) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'seek', {
    episode_title: episodeTitle,
    seek_time: seekTime,
  });
};

export const trackVolumeChange = (episodeTitle: string, volume: number) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'volume_change', {
    episode_title: episodeTitle,
    volume: volume,
  });
};

export const trackPlaybackSpeed = (episodeTitle: string, speed: number) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'playback_speed', {
    episode_title: episodeTitle,
    speed: speed,
  });
};

export const trackEpisodeComplete = (episodeTitle: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'episode_complete', {
    episode_title: episodeTitle,
  });
};

export const trackThemeChange = (theme: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'theme_change', {
    theme: theme,
  });
};

export const trackNavigation = (from: string, to: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'navigation', {
    from: from,
    to: to,
  });
};

export const trackError = (error: string) => {
  if (typeof window === 'undefined' || !analytics) return;
  logEvent(analytics, 'error', {
    error_message: error,
  });
}; 