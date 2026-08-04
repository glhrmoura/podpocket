'use client';

import { Play, Pause, Trash2 } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';
import { WatchLaterEntry } from '@/types/watchLater';
import { Episode } from '@/types/episode';
import { formatDuration, formatPubDate } from '@/utils/format';
import { removeWatchLater } from '@/utils/watchLater';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface WatchLaterEpisodeItemProps {
  entry: WatchLaterEntry;
}

function toEpisode(entry: WatchLaterEntry): Episode {
  return {
    id: entry.episodeId,
    title: entry.title,
    description: entry.description,
    audioUrl: entry.audioUrl,
    imageUrl: entry.imageUrl,
    duration: entry.duration,
    publishedAt: entry.publishedAt,
    podcastName: entry.podcastName,
  };
}

export function WatchLaterEpisodeItem({ entry }: WatchLaterEpisodeItemProps) {
  const { play, pause, close, currentEpisode, isPlaying } = usePlayer();
  const episode = toEpisode(entry);
  const isCurrent = currentEpisode?.id === entry.episodeId;

  const handlePlay = () => {
    if (isCurrent && isPlaying) {
      pause();
    } else {
      play(episode);
    }
  };

  const handleRemove = () => {
    if (isCurrent) {
      close();
    }
    removeWatchLater(entry.episodeId);
  };

  return (
    <div>
      <div className="md:hidden flex gap-4 p-4 rounded-3xl border border-border/60 bg-card/80 backdrop-blur-sm transition-colors hover:border-primary">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-1 ring-border/50">
          <ImageWithFallback
            fill
            src={entry.imageUrl}
            alt={entry.title}
            className="object-cover"
            fallbackSize={32}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="mb-2 line-clamp-2 text-sm font-semibold tracking-tight">
            {entry.title}
          </h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatPubDate(entry.publishedAt)}</span>
            {entry.duration > 0 ? (
              <span className="tabular-nums">{formatDuration(entry.duration)}</span>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full bg-primary text-black hover:bg-primary"
            onClick={handlePlay}
            aria-label={isCurrent && isPlaying ? 'Pausar' : 'Ouvir episódio'}
          >
            {isCurrent && isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="ml-0.5 h-4 w-4" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-muted-foreground hover:text-destructive"
            onClick={handleRemove}
            aria-label="Remover da lista"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="media-card group relative hidden flex-col md:flex">
        <Button
          size="icon"
          variant="ghost"
          className="absolute right-2 top-2 z-10 h-8 w-8 bg-background/80 text-muted-foreground backdrop-blur-sm hover:text-destructive"
          onClick={handleRemove}
          aria-label="Remover da lista"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <CardContent className="flex h-full flex-col p-0">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <ImageWithFallback
              fill
              src={entry.imageUrl}
              alt={entry.title}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              fallbackSize={80}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <Button
                size="icon"
                variant="secondary"
                className="h-14 w-14 scale-90 rounded-full bg-primary text-black transition-transform hover:bg-primary group-hover:scale-100"
                onClick={handlePlay}
                aria-label={isCurrent && isPlaying ? 'Pausar' : 'Ouvir episódio'}
              >
                {isCurrent && isPlaying ? (
                  <Pause className="!h-7 !w-7" />
                ) : (
                  <Play className="!h-7 !w-7 ml-0.5" />
                )}
              </Button>
            </div>
          </div>
          <div className="flex flex-grow flex-col gap-2 p-4">
            <div className="flex items-baseline justify-between gap-2 text-xs leading-none text-muted-foreground">
              <span className="truncate">{formatPubDate(entry.publishedAt)}</span>
              {entry.duration > 0 ? (
                <span className="shrink-0 tabular-nums">
                  {formatDuration(entry.duration)}
                </span>
              ) : null}
            </div>
            <h3 className="line-clamp-2 pr-6 text-base font-semibold tracking-tight transition-colors group-hover:text-primary">
              {entry.title}
            </h3>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
