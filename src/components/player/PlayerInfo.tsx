'use client';

import Image from 'next/image';
import { Headphones } from 'lucide-react';
import { Episode } from '@/types/episode';
import { DEFAULT_EPISODE_IMAGE } from '@/constants/images';
import { useState } from 'react';

interface PlayerInfoProps {
  episode: Episode;
}

export function PlayerInfo({ episode }: PlayerInfoProps) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = episode.imageUrl || DEFAULT_EPISODE_IMAGE;

  return (
    <div className="flex items-center space-x-3 flex-1 min-w-0">
      <div className="relative h-12 w-12 flex-shrink-0">
        {imageError ? (
          <div className="w-full h-full bg-muted flex items-center justify-center rounded-md">
            <Headphones className="h-6 w-6 text-muted-foreground" />
          </div>
        ) : (
          <Image
            src={imageUrl}
            alt={episode.title}
            fill
            className="rounded-md object-cover"
            onError={() => setImageError(true)}
          />
        )}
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