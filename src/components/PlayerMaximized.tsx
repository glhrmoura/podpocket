'use client';

import { Minimize2, Play, Pause, Rewind, FastForward, Volume2, VolumeX, X } from 'lucide-react';
import { usePlayer } from '@/contexts/PlayerContext';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { ImageWithFallback } from './ui/image';
import { formatTime } from '@/utils/format';

interface PlayerMaximizedProps {
  onMinimize?: () => void;
}

export function PlayerMaximized({ onMinimize }: PlayerMaximizedProps) {
  const {
    currentEpisode,
    isPlaying,
    isMuted,
    duration,
    currentTime,
    toggle,
    seek,
    skipForward,
    skipBackward,
    mute,
    unmute,
    close
  } = usePlayer();

  if (!currentEpisode) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <div className="flex justify-end p-4">
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMinimize}
            className="h-10 w-10 bg-background/80 backdrop-blur-sm"
          >
            <Minimize2 className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={close}
            className="h-10 w-10 bg-background/80 backdrop-blur-sm"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-4xl w-full flex flex-col items-center gap-8">
          <div className="w-full aspect-square max-w-md relative">
            <ImageWithFallback
              src={currentEpisode.imageUrl}
              alt={currentEpisode.title}
              fill
              className="object-cover rounded-lg"
              fallbackSize={90}
            />
          </div>
          <div className="w-full flex flex-col items-center gap-4">
            <h2 className="text-2xl font-bold text-center">{currentEpisode.title}</h2>
          </div>
          <div className="w-full max-w-2xl">
            <Slider
              value={[currentTime]}
              max={duration}
              step={1}
              onValueChange={([value]) => seek(value)}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground mt-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="relative flex items-center justify-center w-full max-w-2xl">
            <Button
              variant="ghost"
              size="icon"
              onClick={isMuted ? unmute : mute}
              className="h-12 w-12 absolute left-0"
            >
              {isMuted ? (
                <VolumeX className="h-6 w-6" />
              ) : (
                <Volume2 className="h-6 w-6" />
              )}
            </Button>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={skipBackward}
                  className="h-12 w-12"
                >
                  <Rewind className="h-6 w-6" />
                </Button>
                <span className="text-sm text-muted-foreground">15s</span>
              </div>

              <Button
                variant="default"
                size="icon"
                onClick={toggle}
                className="h-16 w-16"
              >
                {isPlaying ? (
                  <Pause className="h-8 w-8" />
                ) : (
                  <Play className="h-8 w-8" />
                )}
              </Button>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">15s</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={skipForward}
                  className="h-12 w-12"
                >
                  <FastForward className="h-6 w-6" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 