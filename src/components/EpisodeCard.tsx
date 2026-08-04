'use client';

import { memo } from 'react';

import { Episode } from '@/types/episode';

import { formatPubDate, formatDuration } from '@/utils/format';

import { Card, CardContent } from '@/components/ui/card';
import { WatchLaterButton } from '@/components/WatchLaterButton';

interface EpisodeCardProps {
  episode: Episode;
  onClick: (episode: Episode) => void;
}

export const EpisodeCard = memo(function EpisodeCard({
  episode,
  onClick,
}: EpisodeCardProps) {
  return (
    <div className="relative h-full">
      <Card
        className="media-card h-full cursor-pointer"
        onClick={() => onClick(episode)}
      >
        <CardContent className="p-0">
          <div className="flex h-full flex-col">
            <div className="relative aspect-square overflow-hidden bg-muted">
              {episode.imageUrl ? (
                <img
                  src={episode.imageUrl}
                  alt=""
                  width={200}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-muted" />
              )}
            </div>
            <div className="flex flex-grow flex-col p-3 sm:p-4">
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[11px] leading-none text-muted-foreground sm:mb-2 sm:text-xs">
                <span className="truncate">
                  {formatPubDate(episode.publishedAt)}
                </span>
                {episode.duration > 0 ? (
                  <span className="shrink-0 tabular-nums">
                    {formatDuration(episode.duration)}
                  </span>
                ) : null}
              </div>
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight sm:text-base">
                {episode.title}
              </h3>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="absolute right-2 top-2 z-10">
        <WatchLaterButton
          episode={episode}
          className="h-8 w-8 border-border/60 bg-background text-muted-foreground"
        />
      </div>
    </div>
  );
});
