'use client';

import { Play, Pause, Rewind, FastForward } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { playerIconButtonClass } from '@/components/player/utils/icon-button-class';
import { cn } from '@/lib/utils';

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
          className={cn(playerIconButtonClass, 'h-12 w-12')}
        >
          <Rewind className="h-5 w-5" />
        </Button>
        <span className="text-sm text-muted-foreground">{skipSeconds}s</span>
      </div>
      <Button
        variant="default"
        size="icon"
        onClick={onToggle}
        className="h-14 w-14 rounded-xl"
      >
        {isPlaying ? (
          <Pause className="h-7 w-7" />
        ) : (
          <Play className="h-7 w-7" />
        )}
      </Button>

      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{skipSeconds}s</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onSkipForward}
          className={cn(playerIconButtonClass, 'h-12 w-12')}
        >
          <FastForward className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
