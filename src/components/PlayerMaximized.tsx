'use client';

import { Minimize2, Play, Pause, Rewind, FastForward, Volume2, VolumeX, X, ChevronDown } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { formatTime } from '@/utils/format';

import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
    close,
    playbackRate,
    setPlaybackRate
  } = usePlayer();

  if (!currentEpisode) {
    return null;
  }

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className="fixed inset-0 bg-background z-[100] flex flex-col max-h-dvh">
      <div
        className="flex justify-between px-4 pb-4 shrink-0"
        style={{
          paddingTop: 'calc(1rem + env(safe-area-inset-top))',
          paddingLeft: 'calc(1rem + env(safe-area-inset-left))',
          paddingRight: 'calc(1rem + env(safe-area-inset-right))',
        }}
      >
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={isMuted ? unmute : mute}
            className="h-10 w-10 bg-background/80 backdrop-blur-sm"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 bg-background/80 backdrop-blur-sm"
              >
                <span className="text-sm">{playbackRate}x</span>
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {speeds.map((speed) => (
                <DropdownMenuItem
                  key={speed}
                  onClick={() => setPlaybackRate(speed)}
                  className={playbackRate === speed ? "bg-accent" : ""}
                >
                  {speed}x
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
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
      <div
        className="flex-1 flex items-center justify-center p-8 overflow-y-auto"
        style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}
      >
        <div className="max-w-4xl w-full flex flex-col items-center gap-8">
          <div className="w-full aspect-square max-w-xs relative">
            <ImageWithFallback
              src={currentEpisode.imageUrl}
              alt={currentEpisode.title}
              fill
              className="object-cover rounded-lg"
              fallbackSize={90}
            />
          </div>
          <div className="w-full flex flex-col items-center gap-4">
            <h2 className="text-2xl font-bold text-center truncate w-full max-w-2xl">{currentEpisode.title}</h2>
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