'use client';

import { memo, useMemo } from 'react';

import { Play, Pause } from 'lucide-react';

import { usePlayerPlayback } from '@/contexts/PlayerContext';

import { Episode } from '@/types/episode';

import { formatPubDate, formatDuration } from '@/utils/format';
import { stripHtml } from '@/utils/text';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';
import { WatchLaterButton } from '@/components/WatchLaterButton';

interface EpisodeCardProps {
  episode: Episode;
  index: number;
  onClick: (episode: Episode) => void;
}

export const EpisodeCard = memo(function EpisodeCard({
  episode,
  index,
  onClick,
}: EpisodeCardProps) {
  const plainDescription = useMemo(
    () => stripHtml(episode.description),
    [episode.description]
  );

  return (
    <div className="group relative h-full">
      <Card
        className="media-card h-full cursor-pointer"
        onClick={() => onClick(episode)}
      >
        <CardContent className="p-0">
          <div className="flex h-full flex-col">
            <div className="relative aspect-square overflow-hidden bg-muted">
              <ImageWithFallback
                fill
                priority={index < 2}
                sizes="(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
                src={episode.imageUrl}
                alt={episode.title}
                className="object-cover transition-transform duration-500 ease-out md:group-hover:scale-105"
                fallbackSize={80}
              />
              <div className="absolute inset-0 hidden bg-black/35 opacity-0 transition-opacity duration-300 md:flex md:items-center md:justify-center md:group-hover:opacity-100">
                <EpisodeCardPlayButton episode={episode} />
              </div>
            </div>
            <div className="flex flex-grow flex-col p-4">
              <div className="mb-2 flex items-baseline justify-between gap-2 text-xs leading-none text-muted-foreground">
                <span className="truncate">
                  {formatPubDate(episode.publishedAt)}
                </span>
                {episode.duration > 0 ? (
                  <span className="shrink-0 tabular-nums">
                    {formatDuration(episode.duration)}
                  </span>
                ) : null}
              </div>
              <h3 className="mb-2 line-clamp-2 text-base font-semibold leading-snug tracking-tight transition-colors md:group-hover:text-primary">
                {episode.title}
              </h3>
              {plainDescription ? (
                <p className="hidden text-sm leading-relaxed text-muted-foreground sm:line-clamp-2 md:line-clamp-3">
                  {plainDescription}
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="absolute right-2 top-2 z-10">
        <WatchLaterButton
          episode={episode}
          className="h-8 w-8 border-border/60 bg-background/80 backdrop-blur-sm"
        />
      </div>
    </div>
  );
});

const EpisodeCardPlayButton = memo(function EpisodeCardPlayButton({
  episode,
}: {
  episode: Episode;
}) {
  const { currentEpisode, play, pause, isPlaying } = usePlayerPlayback();
  const isCurrentEpisode = currentEpisode?.id === episode.id;

  return (
    <Button
      size="icon"
      variant="secondary"
      className="h-14 w-14 scale-90 rounded-full bg-primary text-black transition-transform hover:bg-primary md:group-hover:scale-100"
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
  );
});
