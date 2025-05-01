'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Play, Pause, ChevronDown, ChevronUp, X, Headphones } from 'lucide-react';
import { usePlayer } from '@/contexts/PlayerContext';
import { Episode } from '@/types/episode';
import { formatPubDate } from '@/utils/format';
import { Button } from '@/components/ui/button';
import { DEFAULT_EPISODE_IMAGE } from '@/constants/images';

interface EpisodeModalProps {
  episode: Episode | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EpisodeModal({ episode, isOpen, onClose }: EpisodeModalProps) {
  const { currentEpisode, play, pause, isPlaying } = usePlayer();
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);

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
  const imageUrl = episode.imageUrl || DEFAULT_EPISODE_IMAGE;
  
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
      className="fixed inset-0 z-50 bg-black/80"
      onClick={handleOverlayClick}
    >
      <div className="fixed inset-0 md:inset-auto md:left-[50%] md:top-[50%] md:translate-x-[-50%] md:translate-y-[-50%] z-50 w-full md:max-w-3xl bg-background shadow-lg md:rounded-lg">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-2xl font-bold">{episode.title}</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[calc(100vh-200px)] [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-muted [&::-webkit-scrollbar-thumb]:bg-primary">
            <div className="flex flex-col md:flex-row gap-8 p-6">
              <div className="w-full md:w-1/3 flex-shrink-0">
                <div className="relative aspect-square">
                  {imageError ? (
                    <div className="w-full h-full bg-muted flex items-center justify-center rounded-lg">
                      <Headphones className="h-24 w-24 text-muted-foreground" />
                    </div>
                  ) : (
                    <Image
                      src={imageUrl}
                      alt={episode.title}
                      fill
                      className="object-cover rounded-lg"
                      onError={() => setImageError(true)}
                    />
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center text-sm text-muted-foreground mb-6">
                  <span>{formatPubDate(episode.publishedAt)}</span>
                </div>
                <Button
                  size="lg"
                  className="w-full border-2 border-primary mb-6"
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
                    <h3 className="text-lg font-semibold mb-2">Descrição</h3>
                    {descriptionContent}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2"
                      onClick={() => setIsExpanded(!isExpanded)}
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4 mr-1" />
                          Mostrar menos
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4 mr-1" />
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
    </div>
  );
} 