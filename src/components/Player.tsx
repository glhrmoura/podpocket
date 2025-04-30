'use client';

import { useState, useEffect } from 'react';

import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Maximize2,
  X
} from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { PlayerMaximized } from './PlayerMaximized';

import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

export function Player() {
  const {
    currentEpisode,
    isPlaying,
    toggle,
    duration: initialDuration,
    currentTime: initialCurrentTime,
    seek,
    skipForward,
    skipBackward,
    isMuted,
    mute,
    unmute,
    close
  } = usePlayer();

  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [duration, setDuration] = useState(initialDuration);
  const [currentTime, setCurrentTime] = useState(initialCurrentTime);

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const VolumeIcon = isMuted ? VolumeX : Volume2;

  const handleVolumeClick = () => {
    if (isMuted) {
      unmute();
    } else {
      mute();
    }
  };

  useEffect(() => {
    setCurrentTime(initialCurrentTime);
  }, [initialCurrentTime]);

  useEffect(() => {
    setDuration(initialDuration);
  }, [initialDuration]);

  if (!currentEpisode) return null;

  if (isMaximized) {
    return <PlayerMaximized onMinimize={() => setIsMaximized(false)} />;
  }

  return (
    <div className="fixed bottom-0 pointer-events-auto left-0 right-0 bg-card border-t border-border px-4 py-3 z-[100] shadow-lg transition-all duration-300">
      <div className="container mx-auto !p-0">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between space-x-3 flex-1 min-w-0 w-full">
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <img
                src={currentEpisode.imageUrl}
                alt={currentEpisode.title}
                className="h-12 w-12 rounded-md object-cover flex-shrink-0"
              />
              <div className="truncate">
                <h4 className="font-medium truncate text-foreground">{currentEpisode.title}</h4>
                <p className="text-sm text-primary-foreground truncate">
                  PodPocket
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleVolumeClick}
                className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
              >
                <VolumeIcon className="!h-6 !w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMaximized(true)}
                className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
              >
                <Maximize2 className="!h-6 !w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
              >
                {isMinimized ? (
                  <ChevronUp className="!h-6 !w-6" />
                ) : (
                  <ChevronDown className="!h-6 !w-6" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={close}
                className="text-primary-foreground hover:text-foreground p-2 min-w-[40px] min-h-[40px]"
              >
                <X className="!h-6 !w-6" />
              </Button>
            </div>
          </div>
          {!isMinimized && (
            <>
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
                    onValueChange={([value]) => seek(value)}
                  />
                </div>
                <span className="text-xs text-primary-foreground tabular-nums">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center justify-center gap-4 w-full">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={skipBackward}
                  className="text-primary-foreground hover:text-foreground"
                >
                  <SkipBack className="!h-6 !w-6" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggle}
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
                  onClick={skipForward}
                  className="text-primary-foreground hover:text-foreground"
                >
                  <SkipForward className="!h-6 !w-6" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
