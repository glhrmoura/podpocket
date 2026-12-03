'use client';

import { memo, useState } from 'react';

import { Episode } from '@/types/episode';

import { formatPubDate, formatDuration } from '@/utils/format';
import { episodeImageSrcSet, episodeImageUrl } from '@/utils/episodeImage';
import { usePageIdle } from '@/hooks/use-page-idle';

import { Card, CardContent } from '@/components/ui/card';
import { WatchLaterButton } from '@/components/WatchLaterButton';

interface EpisodeCardProps {
  episode: Episode;
  onClick: (episode: Episode) => void;
  eager?: boolean;
  priority?: boolean;
}

export const EpisodeCard = memo(function EpisodeCard({
  episode,
  onClick,
  eager = false,
  priority = false,
}: EpisodeCardProps) {
  const [resizeFailed, setResizeFailed] = useState(false);
  const resized =
    !resizeFailed && episode.podcastId && episode.id && episode.imageUrl;
  const pageIdle = usePageIdle();
  const showImage = Boolean(episode.imageUrl) && (resized || pageIdle);

  return (
    <div className="relative h-full">
      <Card
        className="media-card h-full cursor-pointer"
        onClick={() => onClick(episode)}
      >
        <CardContent className="p-0">
          <div className="flex h-full flex-col">
            <div className="relative aspect-square overflow-hidden bg-muted">
              {showImage ? (
                <img
                  src={
                    resized
                      ? episodeImageUrl(
                          episode.podcastId as string,
                          episode.id,
                          episode.imageUrl,
                          384
                        )
                      : episode.imageUrl
                  }
                  srcSet={
                    resized
                      ? episodeImageSrcSet(
                          episode.podcastId as string,
                          episode.id,
                          episode.imageUrl
                        )
                      : undefined
                  }
                  sizes={
                    resized
                      ? '(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 25vw'
                      : undefined
                  }
                  alt=""
                  width={200}
                  height={200}
                  loading={eager || priority ? 'eager' : 'lazy'}
                  fetchPriority={priority ? 'high' : undefined}
                  decoding="async"
                  draggable={false}
                  onError={resized ? () => setResizeFailed(true) : undefined}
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
              <h2 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight sm:text-base">
                {episode.title}
              </h2>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="absolute right-2 top-2 z-10">
        <WatchLaterButton
          episode={episode}
          className="h-8 w-8 border-border bg-background text-muted-foreground"
        />
      </div>
    </div>
  );
});
