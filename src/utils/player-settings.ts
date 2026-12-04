export const SKIP_SECONDS_OPTIONS = [5, 10, 15, 30, 60] as const;

export type SkipSecondsOption = (typeof SKIP_SECONDS_OPTIONS)[number];

export const DEFAULT_SKIP_SECONDS: SkipSecondsOption = 15;

const STORAGE_KEY = 'playerSettings';
const UPDATE_EVENT = 'player-settings-updated';

interface PlayerSettings {
  skipSeconds: SkipSecondsOption;
}

function isSkipSecondsOption(value: unknown): value is SkipSecondsOption {
  return (
    typeof value === 'number' &&
    (SKIP_SECONDS_OPTIONS as readonly number[]).includes(value)
  );
}

function emitUpdate() {
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

function readSettings(): PlayerSettings {
  if (typeof window === 'undefined') {
    return { skipSeconds: DEFAULT_SKIP_SECONDS };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { skipSeconds: DEFAULT_SKIP_SECONDS };
    }

    const parsed = JSON.parse(stored) as Partial<PlayerSettings>;
    return {
      skipSeconds: isSkipSecondsOption(parsed.skipSeconds)
        ? parsed.skipSeconds
        : DEFAULT_SKIP_SECONDS,
    };
  } catch {
    return { skipSeconds: DEFAULT_SKIP_SECONDS };
  }
}

export function getSkipSeconds(): SkipSecondsOption {
  return readSettings().skipSeconds;
}

export function setSkipSeconds(seconds: SkipSecondsOption) {
  if (typeof window === 'undefined') return;

  const next: PlayerSettings = {
    ...readSettings(),
    skipSeconds: seconds,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emitUpdate();
}

export const PLAYER_SETTINGS_UPDATE_EVENT = UPDATE_EVENT;
