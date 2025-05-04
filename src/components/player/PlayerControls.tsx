'use client';

import { Play, Pause, Rewind, FastForward } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface PlayerControlsProps {
  isPlaying: boolean;
  onToggle: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
  skipSeconds: number;
}

export function PlayerControls({
  isPlaying,
  onToggle,
  onSkipForward,
  onSkipBackward,
  skipSeconds,
}: PlayerControlsProps) {
  return (
    <div className="flex items-center justify-center gap-4">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onSkipBackward}
          className="h-12 w-12"
        >
          <Rewind className="h-6 w-6" />
        </Button>
        <span className="text-sm text-muted-foreground">{skipSeconds}s</span>
      </div>
      <Button
        variant="default"
        size="icon"
        onClick={onToggle}
        className="h-16 w-16"
      >
        {isPlaying ? (
          <Pause className="h-8 w-8" />
        ) : (
          <Play className="h-8 w-8" />
        )}
      </Button>

      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{skipSeconds}s</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onSkipForward}
          className="h-12 w-12"
        >
          <FastForward className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
} 