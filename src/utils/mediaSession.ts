import { Episode } from '@/types/episode';

export interface MediaSessionControls {
  play: () => void;
  pause: () => void;
  skipBackward: () => void;
  skipForward: () => void;
  seek: (time: number) => void;
}

function getArtworkType(src: string): string {
  const path = src.split('?')[0].toLowerCase();

  if (path.endsWith('.png')) return 'image/png';
  if (path.endsWith('.webp')) return 'image/webp';
  if (path.endsWith('.gif')) return 'image/gif';

  return 'image/jpeg';
}

function buildArtwork(imageUrl: string): MediaImage[] {
  if (!imageUrl) return [];

  const type = getArtworkType(imageUrl);

  return [
    { src: imageUrl, sizes: '96x96', type },
    { src: imageUrl, sizes: '128x128', type },
    { src: imageUrl, sizes: '192x192', type },
    { src: imageUrl, sizes: '256x256', type },
    { src: imageUrl, sizes: '384x384', type },
    { src: imageUrl, sizes: '512x512', type },
  ];
}

export function updateMediaSessionMetadata(episode: Episode | null) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
    return;
  }

  if (!episode) {
    navigator.mediaSession.metadata = null;
    return;
  }

  const podcastName = episode.podcastName || 'PodPocket';

  navigator.mediaSession.metadata = new MediaMetadata({
    title: episode.title || 'Episódio',
    artist: podcastName,
    album: podcastName,
    artwork: buildArtwork(episode.imageUrl),
  });
}

export function setMediaSessionPlaybackState(
  state: MediaSessionPlaybackState
) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
    return;
  }

  navigator.mediaSession.playbackState = state;
}

export function updateMediaSessionPositionState(options: {
  duration: number;
  position: number;
  playbackRate: number;
}) {
  if (
    typeof navigator === 'undefined' ||
    !('mediaSession' in navigator) ||
    typeof navigator.mediaSession.setPositionState !== 'function'
  ) {
    return;
  }

  const { duration, position, playbackRate } = options;

  if (!Number.isFinite(duration) || duration <= 0) {
    return;
  }

  const safePosition = Math.min(Math.max(position, 0), duration);
  const safeRate =
    Number.isFinite(playbackRate) && playbackRate > 0 ? playbackRate : 1;

  try {
    navigator.mediaSession.setPositionState({
      duration,
      position: safePosition,
      playbackRate: safeRate,
    });
  } catch {
    return;
  }
}

export function setupMediaSessionHandlers(controls: MediaSessionControls) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
    return () => undefined;
  }

  const registered: MediaSessionAction[] = [];

  const bind = (
    action: MediaSessionAction,
    handler: MediaSessionActionHandler
  ) => {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
      registered.push(action);
    } catch {
      return;
    }
  };

  bind('play', () => controls.play());
  bind('pause', () => controls.pause());
  bind('seekbackward', () => controls.skipBackward());
  bind('seekforward', () => controls.skipForward());
  bind('seekto', (details) => {
    if (typeof details.seekTime === 'number') {
      controls.seek(details.seekTime);
    }
  });

  return () => {
    for (const action of registered) {
      try {
        navigator.mediaSession.setActionHandler(action, null);
      } catch {
        continue;
      }
    }
  };
}
