'use client';

import { memo } from 'react';

import { Play, Pause } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { Episode } from '@/types/episode';

import { formatPubDate, formatDuration } from '@/utils/format';
import { stripHtml } from '@/utils/text';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface EpisodeCardProps {
  episode: Episode;
  index: number;
  onClick: () => void;
}

export const EpisodeCard = memo(function EpisodeCard({
  episode,
  index,
  onClick,
}: EpisodeCardProps) {
  const { currentEpisode, play, pause, isPlaying } = usePlayer();
  const isCurrentEpisode = currentEpisode?.id === episode.id;
  const plainDescription = stripHtml(episode.description);

  return (
    <Card className="media-card cursor-pointer group" onClick={onClick}>
      <CardContent className="p-0">
        <div className="flex flex-col h-full">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <ImageWithFallback
              fill
              priority={index <= 2}
              src={episode.imageUrl}
              alt={episode.title}
              className="object-cover transition-transform duration-500 ease-out md:group-hover:scale-105"
              fallbackSize={80}
            />
            <div className="absolute inset-0 hidden bg-black/35 opacity-0 transition-opacity duration-300 md:flex md:items-center md:justify-center md:group-hover:opacity-100">
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full text-black w-14 h-14 bg-primary hover:bg-primary scale-90 md:group-hover:scale-100 transition-transform"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isCurrentEpisode && isPlaying) {
                    pause();
                  } else {
                    play(episode);
                  }
                }}
              >
                {isCurrentEpisode && isPlaying ? (
                  <Pause className="!h-7 !w-7" />
                ) : (
                  <Play className="!h-7 !w-7 ml-0.5" />
                )}
              </Button>
            </div>
          </div>
          <div className="p-4 flex flex-col flex-grow">
            <div className="mb-2 flex items-baseline justify-between gap-2 text-xs leading-none text-muted-foreground">
              <span className="truncate">{formatPubDate(episode.publishedAt)}</span>
              {episode.duration > 0 ? (
                <span className="shrink-0 tabular-nums">
                  {formatDuration(episode.duration)}
                </span>
              ) : null}
            </div>
            <h3 className="text-base font-semibold tracking-tight leading-snug mb-2 line-clamp-2 md:group-hover:text-primary transition-colors">
              {episode.title}
            </h3>
            {plainDescription ? (
              <p className="hidden text-sm text-muted-foreground leading-relaxed sm:line-clamp-2 md:line-clamp-3">
                {plainDescription}
              </p>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
