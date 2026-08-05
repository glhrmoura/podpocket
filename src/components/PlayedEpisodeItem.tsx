'use client';

import { Play, Pause, Trash2 } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';
import { PlaybackHistoryEntry } from '@/types/playbackHistory';
import { Episode } from '@/types/episode';
import { formatTime } from '@/utils/format';
import { removePlaybackEntry } from '@/utils/playbackHistory';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
        <span>{Math.round(progress)}%</span>
      </div>
    </div>
  );
}

export function PlayedEpisodeItem({ entry }: PlayedEpisodeItemProps) {
  const { play, pause, close, currentEpisode, isPlaying } = usePlayer();
  const episode = toEpisode(entry);
  const isCurrent = currentEpisode?.id === entry.episodeId;
  const duration = entry.duration || 1;
  const progress = Math.min((entry.currentTime / duration) * 100, 100);

  const handlePlay = () => {
    if (isCurrent && isPlaying) {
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
      <div className="md:hidden flex gap-4 p-4 rounded-3xl border border-border/60 bg-card/80 backdrop-blur-sm hover:border-primary/30 transition-colors">
        <div className="relative w-16 h-16 shrink-0 rounded-2xl overflow-hidden ring-1 ring-border/50">
          <ImageWithFallback
            fill
            src={entry.imageUrl}
            alt={entry.title}
            className="object-cover"
            fallbackSize={32}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm tracking-tight line-clamp-2 mb-2">{entry.title}</h3>
          <ProgressInfo currentTime={entry.currentTime} duration={duration} progress={progress} />
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary"
            onClick={handlePlay}
            aria-label={isCurrent && isPlaying ? 'Pausar' : 'Continuar reprodução'}
          >
            {isCurrent && isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" />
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

      <Card className="media-card hidden md:flex flex-col relative group">
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-2 right-2 z-10 h-8 w-8 text-muted-foreground hover:text-destructive bg-background/80 backdrop-blur-sm"
          onClick={handleRemove}
          aria-label="Remover da lista"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <CardContent className="p-0 flex flex-col h-full">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <ImageWithFallback
              fill
              src={entry.imageUrl}
              alt={entry.title}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              fallbackSize={80}
            />
            <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full w-14 h-14 scale-90 bg-primary text-primary-foreground transition-transform hover:bg-primary group-hover:scale-100"
                onClick={handlePlay}
                aria-label={isCurrent && isPlaying ? 'Pausar' : 'Continuar reprodução'}
              >
                {isCurrent && isPlaying ? (
                  <Pause className="!h-7 !w-7" />
                ) : (
                  <Play className="!h-7 !w-7 ml-0.5" />
                )}
              </Button>
            </div>
          </div>
          <div className="p-4 flex flex-col flex-grow gap-3">
            <h3 className="text-base font-semibold tracking-tight line-clamp-2 pr-6 group-hover:text-primary transition-colors">
              {entry.title}
            </h3>
            <ProgressInfo currentTime={entry.currentTime} duration={duration} progress={progress} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
