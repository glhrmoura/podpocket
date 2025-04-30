'use client';

import { useState } from 'react';

import { Play, Pause, Headphones } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { Episode } from '@/types/episode';

import { formatPubDate } from '@/utils/format';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface EpisodeCardProps {
  episode: Episode;
  index?: number;
  onClick: () => void;
}

export function EpisodeCard({ episode, index, onClick }: EpisodeCardProps) {
  const [imageError, setImageError] = useState(false);
  const { currentEpisode, play, pause, isPlaying } = usePlayer();

  const isCurrentEpisode = currentEpisode?.id === episode.id;

  return (
    <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <CardContent className="p-0">
        <div className="flex flex-col h-full">
          <div className="relative aspect-square">
            {imageError ? (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <Headphones className="h-12 w-12 text-muted-foreground" />
              </div>
            ) : (
              <img
                src={episode.imageUrl}
                alt={episode.title}
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            )}
            <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full text-primary-foreground w-16 h-16 bg-primary hover:bg-primary"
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
                  <Pause className="!h-8 !w-8" />
                ) : (
                  <Play className="!h-8 !w-8 ml-1" />
                )}
              </Button>
            </div>
          </div>
          <div className="p-4 flex flex-col flex-grow">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-1">
              {index !== undefined && (
                <span className="font-semibold text-primary mr-2">#{index}</span>
              )}
              <span>{formatPubDate(episode.publishedAt)}</span>
            </div>
            <h3 className="text-xl font-bold mb-2 line-clamp-2">{episode.title}</h3>
            <div 
              className="text-sm text-muted-foreground line-clamp-3"
              dangerouslySetInnerHTML={{ __html: episode.description }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
