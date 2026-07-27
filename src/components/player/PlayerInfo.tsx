'use client';

import { Episode } from '@/types/episode';
import { ImageWithFallback } from '@/components/ui/image';

interface PlayerInfoProps {
  episode: Episode;
}

export function PlayerInfo({ episode }: PlayerInfoProps) {
  return (
    <div className="flex items-center space-x-3 flex-1 min-w-0">
      <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl">
        <ImageWithFallback
          fill
          src={episode.imageUrl}
          alt={episode.title}
          className="rounded-xl object-cover"
          fallbackSize={24}
        />
      </div>
      <div className="truncate">
        <h4 className="font-medium truncate text-foreground">{episode.title}</h4>
        <p className="text-sm text-primary-foreground truncate">
          PodPocket
        </p>
      </div>
    </div>
  );
} 