'use client';

import { whenPageSettled } from '@/utils/idle';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

type Analytics = import('firebase/analytics').Analytics;

const ANALYTICS_FALLBACK_MS = 15000;
const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

function whenUserEngaged(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      for (const event of INTERACTION_EVENTS) {
        window.removeEventListener(event, finish, true);
      }
      resolve();
    };
    const timer = window.setTimeout(finish, ANALYTICS_FALLBACK_MS);
    for (const event of INTERACTION_EVENTS) {
      window.addEventListener(event, finish, { capture: true, passive: true });
    }
  });
}

let analytics: Analytics | undefined;
let analyticsPromise: Promise<Analytics | undefined> | null = null;
function getAnalyticsInstance() {
  if (
    typeof window === 'undefined' ||
    !firebaseConfig.apiKey ||
    !firebaseConfig.measurementId
  ) {
    return Promise.resolve(undefined);
  }

  if (analytics) {
    return Promise.resolve(analytics);
  }

  if (!analyticsPromise) {
    analyticsPromise = whenPageSettled()
      .then(whenUserEngaged)
      .then(() =>
        Promise.all([import('firebase/app'), import('firebase/analytics')])
      )
      .then(([appModule, analyticsModule]) => {
        const app =
          appModule.getApps()[0] ?? appModule.initializeApp(firebaseConfig);
        analytics = analyticsModule.getAnalytics(app);
        return analytics;
      });
  }

  return analyticsPromise;
}

function track(eventName: string, params: Record<string, unknown>) {
  void getAnalyticsInstance().then((instance) => {
    if (!instance) return;
    void import('firebase/analytics').then(({ logEvent }) => {
      logEvent(instance, eventName, params);
    });
  });
}

export const trackPageView = (page: string) => {
  if (typeof window === 'undefined') return;
  track('page_view', {
    page_path: page,
    page_title: document.title,
  });
};

export const trackPlay = (episodeTitle: string) => {
  track('play', {
    episode_title: episodeTitle,
  });
};

export const trackPause = (episodeTitle: string) => {
  track('pause', {
    episode_title: episodeTitle,
  });
};

export const trackSeek = (episodeTitle: string, seekTime: number) => {
  track('seek', {
    episode_title: episodeTitle,
    seek_time: seekTime,
  });
};

export const trackVolumeChange = (episodeTitle: string, volume: number) => {
  track('volume_change', {
    episode_title: episodeTitle,
    volume: volume,
  });
};

export const trackPlaybackSpeed = (episodeTitle: string, speed: number) => {
  track('playback_speed', {
    episode_title: episodeTitle,
    speed: speed,
  });
};

export const trackEpisodeComplete = (episodeTitle: string) => {
  track('episode_complete', {
    episode_title: episodeTitle,
  });
};

export const trackThemeChange = (theme: string) => {
  track('theme_change', {
    theme: theme,
  });
};

export const trackNavigation = (from: string, to: string) => {
  track('navigation', {
    from: from,
    to: to,
  });
};

export const trackError = (error: string) => {
  track('error', {
    error_message: error,
  });
};
