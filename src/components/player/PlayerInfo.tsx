'use client';

import { Episode } from '@/types/episode';
import { resizedEpisodeImage } from '@/utils/episode-image';
import { ImageWithFallback } from '@/components/ui/image';

interface PlayerInfoProps {
  episode: Episode;
  onClick?: () => void;
}

export function PlayerInfo({ episode, onClick }: PlayerInfoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Abrir player maximizado"
      className="flex min-w-0 flex-1 items-center space-x-3 text-left transition-opacity hover:opacity-90"
    >
      <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl">
        <ImageWithFallback
          fill
          src={resizedEpisodeImage({
            podcastId: episode.podcastId,
            episodeId: episode.id,
            imageUrl: episode.imageUrl,
          })}
          fallbackSrc={episode.imageUrl}
          sizes="48px"
          alt={episode.title}
          className="rounded-xl object-cover"
          fallbackSize={24}
        />
      </div>
      <div className="min-w-0 truncate">
        <h4 className="truncate font-medium text-foreground">{episode.title}</h4>
        <p className="truncate text-sm text-muted-foreground">PodPocket</p>
      </div>
    </button>
  );
}
