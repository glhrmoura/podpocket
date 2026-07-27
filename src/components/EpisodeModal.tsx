'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, ChevronDown, ChevronUp, X } from 'lucide-react';
import { usePlayer } from '@/contexts/PlayerContext';
import { Episode } from '@/types/episode';
import { formatPubDate } from '@/utils/format';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image';

interface EpisodeModalProps {
  episode: Episode | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EpisodeModal({ episode, isOpen, onClose }: EpisodeModalProps) {
  const { currentEpisode, play, pause, isPlaying } = usePlayer();
  const [isExpanded, setIsExpanded] = useState(false);

  const descriptionContent = useMemo(() => (
    <div
      className={`text-muted-foreground transition-all duration-300 break-words ${isExpanded ? '' : 'line-clamp-3'}`}
      dangerouslySetInnerHTML={{ __html: episode?.description || '' }}
    />
  ), [episode?.description, isExpanded]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!episode || !isOpen) return null;

  const isCurrentEpisode = currentEpisode?.id === episode.id;

  const handlePlayPause = () => {
    if (isCurrentEpisode && isPlaying) {
      pause();
    } else {
      play(episode);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-stretch justify-center bg-black/80 md:items-center md:p-6"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingRight: 'env(safe-area-inset-right)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
      }}
      onClick={handleOverlayClick}
    >
      <div
        className="flex h-full w-full max-h-full flex-col overflow-hidden bg-background shadow-2xl md:h-auto md:max-h-[min(90dvh,40rem)] md:max-w-3xl md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border/50 px-6 py-4 md:p-6">
          <h2 className="pr-4 text-xl font-bold tracking-tight md:text-2xl">
            {episode.title}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="shrink-0 rounded-full opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-muted [&::-webkit-scrollbar-thumb]:bg-primary">
          <div className="flex flex-col gap-8 p-6 md:flex-row">
            <div className="w-full flex-shrink-0 md:w-1/3">
              <div className="relative aspect-square overflow-hidden rounded-2xl ring-1 ring-border/50">
                <ImageWithFallback
                  fill
                  src={episode.imageUrl}
                  alt={episode.title}
                  className="object-cover"
                  fallbackSize={64}
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-6 flex items-center text-sm text-muted-foreground">
                <span>{formatPubDate(episode.publishedAt)}</span>
              </div>
              <Button
                size="lg"
                className="mb-6 w-full border-2 border-primary"
                onClick={handlePlayPause}
              >
                {isCurrentEpisode && isPlaying ? (
                  <>
                    <Pause className="mr-2 h-5 w-5" /> Pausar
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-5 w-5 ml-1" /> Ouvir Episódio
                  </>
                )}
              </Button>
              <div className="space-y-4">
                <div>
                  <h3 className="mb-2 text-lg font-semibold">Descrição</h3>
                  {descriptionContent}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={() => setIsExpanded(!isExpanded)}
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="mr-1 h-4 w-4" />
                        Mostrar menos
                      </>
                    ) : (
                      <>
                        <ChevronDown className="mr-1 h-4 w-4" />
                        Mostrar mais
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 