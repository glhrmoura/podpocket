'use client';

import { Episode } from '@/types/episode';

interface PlayerInfoProps {
  episode: Episode;
}

export function PlayerInfo({ episode }: PlayerInfoProps) {
  return (
    <div className="flex items-center space-x-3 flex-1 min-w-0">
      <img
        src={episode.imageUrl}
        alt={episode.title}
        className="h-12 w-12 rounded-md object-cover flex-shrink-0"
      />
      <div className="truncate">
        <h4 className="font-medium truncate text-foreground">{episode.title}</h4>
        <p className="text-sm text-primary-foreground truncate">
          PodPocket
        </p>
      </div>
    </div>
  );
} 