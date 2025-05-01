'use client';

import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface PlayerControlsProps {
  isPlaying: boolean;
  onToggle: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
}

export function PlayerControls({
  isPlaying,
  onToggle,
  onSkipForward,
  onSkipBackward,
}: PlayerControlsProps) {
  return (
    <div className="flex items-center justify-center gap-4 w-full">
      <Button
        variant="ghost"
        size="icon"
        onClick={onSkipBackward}
        className="text-primary-foreground hover:text-foreground"
      >
        <SkipBack className="!h-6 !w-6" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="text-primary-foreground hover:text-primary"
      >
        {isPlaying ? (
          <Pause className="!h-6 !w-6" />
        ) : (
          <Play className="!h-6 !w-6 ml-1" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onSkipForward}
        className="text-primary-foreground hover:text-foreground"
      >
        <SkipForward className="!h-6 !w-6" />
      </Button>
    </div>
  );
} 