'use client';

import { Pause, Play, Trash2 } from 'lucide-react';

import { usePlayer } from '@/contexts/player-context';
import { PlaybackHistoryEntry } from '@/types/playback-history';
import { Episode } from '@/types/episode';
import { formatTime } from '@/utils/format';
import { removePlaybackEntry } from '@/utils/playback-history';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  CATALOG_GRID_SIZES,
  resizedEpisodeImage,
} from '@/utils/episode-image';
import { ImageWithFallback } from '@/components/ui/image';

interface PlayedEpisodeItemProps {
  entry: PlaybackHistoryEntry;
}

function toEpisode(entry: PlaybackHistoryEntry): Episode {
  return {
    id: entry.episodeId,
    title: entry.title,
    description: entry.description,
    audioUrl: entry.audioUrl,
    imageUrl: entry.imageUrl,
    duration: entry.duration,
    publishedAt: entry.publishedAt,
    podcastName: entry.podcastName,
    podcastId: entry.podcastId,
  };
}

function ProgressInfo({
  currentTime,
  duration,
  progress,
}: {
  currentTime: number;
  duration: number;
  progress: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <span className="tabular-nums">{Math.round(progress)}%</span>
      </div>
    </div>
  );
}

export function PlayedEpisodeItem({ entry }: PlayedEpisodeItemProps) {
  const { play, pause, close, currentEpisode, isPlaying } = usePlayer();
  const episode = toEpisode(entry);
  const isCurrent = currentEpisode?.id === entry.episodeId;
  const isEpisodePlaying = isCurrent && isPlaying;
  const duration = entry.duration || 1;
  const progress = Math.min((entry.currentTime / duration) * 100, 100);
  const playLabel = isEpisodePlaying ? 'Pausar' : 'Continuar episódio';

  const handlePlay = () => {
    if (isEpisodePlaying) {
      pause();
    } else {
      play(episode, entry.currentTime);
    }
  };

  const handleRemove = () => {
    if (isCurrent) {
      close();
    }
    removePlaybackEntry(entry.episodeId);
  };

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-3xl border border-border/50 bg-card/40 p-4 backdrop-blur-sm transition-colors hover:border-primary hover:bg-card/70 md:hidden">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={handlePlay}
            className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-muted ring-1 ring-border/50"
            aria-label={playLabel}
          >
            <ImageWithFallback
              fill
              src={resizedEpisodeImage({
                podcastId: entry.podcastId,
                episodeId: entry.episodeId,
                imageUrl: entry.imageUrl,
              })}
              fallbackSrc={entry.imageUrl}
              sizes="72px"
              alt={entry.title}
              className="object-cover"
              fallbackSize={40}
            />
          </button>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
            {entry.podcastName ? (
              <p className="truncate text-[11px] font-medium uppercase tracking-wider text-primary/80">
                {entry.podcastName}
              </p>
            ) : null}
            <h2 className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight">
              {entry.title}
            </h2>
            <ProgressInfo
              currentTime={entry.currentTime}
              duration={duration}
              progress={progress}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/40 pt-3">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-10 w-10 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-destructive"
            onClick={handleRemove}
            aria-label="Remover da lista"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary"
            onClick={handlePlay}
          >
            {isEpisodePlaying ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Pausar
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Continuar
              </>
            )}
          </Button>
        </div>
      </div>

      <Card className="media-card group relative hidden flex-col md:flex">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="absolute right-2 top-2 z-10 h-8 w-8 rounded-xl border border-border/60 bg-background/80 text-muted-foreground backdrop-blur-sm hover:bg-muted hover:text-destructive"
          onClick={handleRemove}
          aria-label="Remover da lista"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <CardContent className="flex h-full flex-col p-0">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <ImageWithFallback
              fill
              src={resizedEpisodeImage({
                podcastId: entry.podcastId,
                episodeId: entry.episodeId,
                imageUrl: entry.imageUrl,
              })}
              fallbackSrc={entry.imageUrl}
              sizes={CATALOG_GRID_SIZES}
              alt={entry.title}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              fallbackSize={80}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <Button
                type="button"
                size="icon"
                className="h-14 w-14 scale-90 rounded-xl bg-primary text-primary-foreground transition-transform hover:bg-primary group-hover:scale-100"
                onClick={handlePlay}
                aria-label={playLabel}
              >
                {isEpisodePlaying ? (
                  <Pause className="!h-7 !w-7" />
                ) : (
                  <Play className="!h-7 !w-7 ml-0.5" />
                )}
              </Button>
            </div>
          </div>
          <div className="flex flex-grow flex-col gap-2.5 p-4">
            {entry.podcastName ? (
              <p className="truncate text-xs font-medium uppercase tracking-wider text-primary/80">
                {entry.podcastName}
              </p>
            ) : null}
            <h2 className="line-clamp-2 pr-6 text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
              {entry.title}
            </h2>
            <ProgressInfo
              currentTime={entry.currentTime}
              duration={duration}
              progress={progress}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
