export function parseDuration(duration?: string): number {
  if (!duration) return 0;

  if (duration.includes(':')) {
    const parts = duration.split(':').map((part) => Number(part) || 0);

    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }

    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
  }

  return Number.parseInt(duration, 10) || 0;
}
