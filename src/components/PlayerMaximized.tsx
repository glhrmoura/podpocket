'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Minimize2, Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X, Headphones } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { Slider } from './ui/slider';
import { Button } from './ui/button';

import { formatTime } from '@/utils/format';
import { DEFAULT_EPISODE_IMAGE } from '@/constants/images';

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

  const [imageError, setImageError] = useState(false);

  if (!currentEpisode) {
    return null;
  }

  const imageUrl = currentEpisode.imageUrl || DEFAULT_EPISODE_IMAGE;

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-4xl w-full flex flex-col items-center gap-8">
          <div className="w-full aspect-square max-w-md relative">
            {imageError ? (
              <div className="w-full h-full bg-muted flex items-center justify-center rounded-lg">
                <Headphones className="h-24 w-24 text-muted-foreground" />
              </div>
            ) : (
              <Image
                src={imageUrl}
                alt={currentEpisode.title}
                fill
                className="object-cover rounded-lg"
                onError={() => setImageError(true)}
              />
            )}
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
              <Button
                variant="ghost"
                size="icon"
                onClick={skipBackward}
                className="h-12 w-12"
              >
                <SkipBack className="h-6 w-6" />
              </Button>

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

              <Button
                variant="ghost"
                size="icon"
                onClick={skipForward}
                className="h-12 w-12"
              >
                <SkipForward className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto flex justify-end">
        <div className="flex gap-2 fixed bottom-4 right-4 z-50">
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
    </div>
  );
} 