'use client';

import Link from 'next/link';
import {
  Minimize2,
  Play,
  Pause,
  Rewind,
  FastForward,
  Volume2,
  VolumeX,
  X,
  ChevronDown,
  CalendarDays,
  Clock,
} from 'lucide-react';

import { usePlayer } from '@/contexts/player-context';

import { formatDuration, formatPubDate, formatTime } from '@/utils/format';

import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { resizedEpisodeImage } from '@/utils/episode-image';
import { ImageWithFallback } from '@/components/ui/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  playerIconButtonClass,
  playerIconButtonWideClass,
} from '@/components/player/utils/icon-button-class';
import { cn } from '@/lib/utils';

interface PlayerMaximizedProps {
  open: boolean;
  onMinimize?: () => void;
  onExitComplete?: () => void;
}

export function PlayerMaximized({
  open,
  onMinimize,
  onExitComplete,
}: PlayerMaximizedProps) {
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
    setPlaybackRate,
    skipSeconds,
  } = usePlayer();

  if (!currentEpisode) {
    return null;
  }

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const podcastHref = currentEpisode.podcastId
    ? `/podcast/${currentEpisode.podcastId}`
    : null;

  return (
    <div
      data-state={open ? 'open' : 'closed'}
      className={cn(
        'fixed inset-0 z-[100] flex h-dvh max-h-dvh flex-col overflow-hidden bg-background',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom',
        'data-[state=open]:duration-300 data-[state=closed]:duration-300',
        'fill-mode-forwards'
      )}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        if (!open) onExitComplete?.();
      }}
    >
      <div
        className="flex shrink-0 justify-between px-4 pb-3"
        style={{
          paddingTop: 'calc(0.75rem + env(safe-area-inset-top))',
          paddingLeft: 'calc(1rem + env(safe-area-inset-left))',
          paddingRight: 'calc(1rem + env(safe-area-inset-right))',
        }}
      >
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={isMuted ? unmute : mute}
            className={playerIconButtonClass}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={playerIconButtonWideClass}>
                <span className="text-sm">{playbackRate}x</span>
                <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="z-[110]">
              {speeds.map((speed) => (
                <DropdownMenuItem
                  key={speed}
                  onClick={() => setPlaybackRate(speed)}
                  className={playbackRate === speed ? 'bg-accent' : ''}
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
            className={playerIconButtonClass}
          >
            <Minimize2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={close}
            className={playerIconButtonClass}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        className="flex min-h-0 flex-1 flex-col px-5"
        style={{
          paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
          paddingLeft: 'calc(1.25rem + env(safe-area-inset-left))',
          paddingRight: 'calc(1.25rem + env(safe-area-inset-right))',
        }}
      >
        <div className="flex min-h-0 flex-1 items-center justify-center py-2">
          <div className="relative aspect-square h-full max-h-full w-auto max-w-full">
            <ImageWithFallback
              src={resizedEpisodeImage({
                podcastId: currentEpisode.podcastId,
                episodeId: currentEpisode.id,
                imageUrl: currentEpisode.imageUrl,
              })}
              fallbackSrc={currentEpisode.imageUrl}
              sizes="(max-width: 768px) 90vw, 512px"
              alt={currentEpisode.title}
              fill
              className="rounded-3xl object-cover"
              fallbackSize={90}
            />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-2xl shrink-0 flex-col items-center gap-4 pt-3 sm:gap-5 sm:pt-4">
          <div className="flex w-full flex-col items-center gap-2">
            {currentEpisode.podcastName ? (
              podcastHref ? (
                <Link
                  href={podcastHref}
                  onClick={onMinimize}
                  className="max-w-full truncate text-center text-sm font-medium text-primary transition-opacity hover:opacity-80"
                >
                  {currentEpisode.podcastName}
                </Link>
              ) : (
                <p className="max-w-full truncate text-center text-sm font-medium text-primary">
                  {currentEpisode.podcastName}
                </p>
              )
            ) : null}
            <h2 className="line-clamp-2 w-full text-center text-xl font-bold leading-snug sm:text-2xl">
              {currentEpisode.title}
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
              {currentEpisode.publishedAt ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatPubDate(currentEpisode.publishedAt)}
                </span>
              ) : null}
              {currentEpisode.duration > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDuration(currentEpisode.duration)}
                </span>
              ) : null}
            </div>
          </div>

          <div className="w-full">
            <Slider
              value={[currentTime]}
              max={duration}
              step={1}
              onValueChange={([value]) => seek(value)}
              className="w-full"
            />
            <div className="mt-2 flex justify-between text-sm text-muted-foreground">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={skipBackward}
                className={cn(playerIconButtonClass, 'h-12 w-12')}
              >
                <Rewind className="h-5 w-5" />
              </Button>
              <span className="text-sm text-muted-foreground">{skipSeconds}s</span>
            </div>

            <Button
              variant="default"
              size="icon"
              onClick={toggle}
              className="h-14 w-14 rounded-xl sm:h-16 sm:w-16"
            >
              {isPlaying ? (
                <Pause className="h-7 w-7 sm:h-8 sm:w-8" />
              ) : (
                <Play className="h-7 w-7 sm:h-8 sm:w-8" />
              )}
            </Button>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{skipSeconds}s</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={skipForward}
                className={cn(playerIconButtonClass, 'h-12 w-12')}
              >
                <FastForward className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
