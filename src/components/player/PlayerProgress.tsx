'use client';

import { formatTime } from '@/utils/format';

import { Slider } from '@/components/ui/slider';

interface PlayerProgressProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

export function PlayerProgress({ currentTime, duration, onSeek }: PlayerProgressProps) {
  return (
    <div className="flex items-center gap-2 w-full">
      <span className="text-xs text-primary-foreground tabular-nums">
        {formatTime(currentTime)}
      </span>
      <div className="flex-1">
        <Slider
          step={1}
          className="w-full"
          max={duration || Infinity}
          value={[currentTime]}
          onValueChange={([value]) => onSeek(value)}
        />
      </div>
      <span className="text-xs text-primary-foreground tabular-nums">
        {formatTime(duration)}
      </span>
    </div>
  );
} 