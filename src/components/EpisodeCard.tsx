'use client';

import { memo } from 'react';

import { Play, Pause } from 'lucide-react';

import { usePlayer } from '@/contexts/PlayerContext';

import { Episode } from '@/types/episode';

import { formatPubDate, formatDuration } from '@/utils/format';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface EpisodeCardProps {
  episode: Episode;
  index: number;
  onClick: () => void;
}

export const EpisodeCard = memo(function EpisodeCard({ episode, index, onClick }: EpisodeCardProps) {
  const { currentEpisode, play, pause, isPlaying } = usePlayer();
  const isCurrentEpisode = currentEpisode?.id === episode.id;

  return (
    <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <CardContent className="p-0">
        <div className="flex flex-col h-full">
          <div className="relative aspect-square overflow-hidden rounded-t-lg">
            <ImageWithFallback
              fill
              src={episode.imageUrl}
              alt={episode.title}
              className="object-cover"
              fallbackSize={80}
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full text-black w-16 h-16 bg-primary hover:bg-primary"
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
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-1 gap-2">
              <svg className="text-primary shrink-0" width="18" height="18" viewBox="0 0 370 370" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M185.125 203.729V351.396" stroke="#29E0A9" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M67.7301 302.666C44.4764 279.441 28.634 249.841 22.2073 217.61C15.7805 185.38 19.0583 151.967 31.6258 121.599C44.1933 91.232 65.4859 65.2747 92.8095 47.0115C120.133 28.7483 152.26 19 185.125 19C217.99 19 250.117 28.7483 277.441 47.0115C304.764 65.2747 326.057 91.232 338.624 121.599C351.192 151.967 354.47 185.38 348.043 217.61C341.616 249.841 325.774 279.441 302.52 302.666" stroke="#29E0A9" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M250.468 250.614C263.351 237.697 272.118 221.252 275.66 203.356C279.203 185.459 277.361 166.914 270.369 150.064C263.377 133.213 251.548 118.813 236.375 108.682C221.203 98.5515 203.369 93.1445 185.125 93.1445C166.881 93.1445 149.047 98.5515 133.875 108.682C118.703 118.813 106.873 133.213 99.881 150.064C92.8889 166.914 91.0476 185.459 94.5897 203.356C98.1319 221.252 106.899 237.697 119.783 250.614" stroke="#29E0A9" strokeWidth="36.9167" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex items-center gap-2 min-w-0">
                <span className="truncate">{formatPubDate(episode.publishedAt)}</span>
                {episode.duration > 0 && (
                  <>
                    <span className="text-muted-foreground/50">·</span>
                    <span className="shrink-0">{formatDuration(episode.duration)}</span>
                  </>
                )}
              </div>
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
});
