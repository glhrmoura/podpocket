'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Clock, CalendarDays, X } from 'lucide-react';
import { usePlayer } from '@/contexts/PlayerContext';
import { Episode } from '@/types/episode';
import { formatDuration, formatPubDate } from '@/utils/format';
import { formatEpisodeDescription } from '@/utils/text';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image';
import { cn } from '@/lib/utils';

interface EpisodeModalProps {
  episode: Episode | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EpisodeModal({ episode, isOpen, onClose }: EpisodeModalProps) {
  const { currentEpisode, play, pause, isPlaying } = usePlayer();
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);

  useEffect(() => {
    setIsExpanded(false);
  }, [episode?.id]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (!isOpen) return;

    const scrollY = window.scrollY;
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      window.scrollTo(0, scrollY);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!isOpen || !el) return;

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const currentY = e.touches[0]?.clientY ?? 0;
      const deltaY = currentY - touchStartY.current;
      const { scrollTop, scrollHeight, clientHeight } = el;
      const canScroll = scrollHeight > clientHeight + 1;
      const atTop = scrollTop <= 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;

      if (!canScroll || (atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        e.preventDefault();
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
    };
  }, [isOpen, episode?.id, isExpanded]);

  const descriptionHtml = useMemo(
    () => formatEpisodeDescription(episode?.description || ''),
    [episode?.description]
  );

  if (!episode || !isOpen) return null;

  const isCurrentEpisode = currentEpisode?.id === episode.id;
  const isEpisodePlaying = isCurrentEpisode && isPlaying;

  const handlePlayPause = () => {
    if (isEpisodePlaying) {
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
      className="fixed inset-0 z-[200] flex items-center justify-center overscroll-none bg-black/80 p-4 md:p-6"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingRight: 'env(safe-area-inset-right)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
      }}
      onClick={handleOverlayClick}
    >
      <div
        className="relative flex h-auto max-h-[90dvh] w-full flex-col overflow-hidden overscroll-none rounded-3xl bg-background shadow-2xl md:max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute right-3 top-3 z-10 md:right-4 md:top-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-9 w-9 rounded-full border border-border/60 bg-background/90 text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </Button>
        </div>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-y-none touch-pan-y max-md:[scrollbar-width:none] max-md:[-ms-overflow-style:none] max-md:[&::-webkit-scrollbar]:hidden md:[&::-webkit-scrollbar]:w-[5px] md:[&::-webkit-scrollbar-track]:bg-transparent md:[&::-webkit-scrollbar-thumb]:bg-primary/70"
        >
          <div className="flex flex-col gap-6 p-5 pt-14 md:gap-8 md:p-8 md:pt-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-8">
              <div className="mx-auto w-44 shrink-0 sm:w-52 md:mx-0 md:w-56">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted ring-1 ring-border/50 shadow-lg shadow-black/20">
                  <ImageWithFallback
                    fill
                    src={episode.imageUrl}
                    alt={episode.title}
                    className="object-cover"
                    fallbackSize={64}
                  />
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-5 md:pr-10">
                <div className="space-y-3">
                  <h2 className="text-xl font-semibold tracking-tight leading-snug md:text-2xl">
                    {episode.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatPubDate(episode.publishedAt)}
                    </span>
                    {episode.duration > 0 ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(episode.duration)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <Button
                  size="lg"
                  className="h-12 w-full rounded-2xl text-base font-semibold"
                  onClick={handlePlayPause}
                >
                  {isEpisodePlaying ? (
                    <>
                      <Pause className="mr-2 h-5 w-5" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-5 w-5" />
                      Ouvir episódio
                    </>
                  )}
                </Button>
              </div>
            </div>

            <section className="space-y-3 border-t border-border/50 pt-6">
              <h3 className="text-sm font-semibold tracking-wide text-foreground">
                Descrição
              </h3>
              <div
                className={cn(
                  'episode-description',
                  !isExpanded && 'line-clamp-2'
                )}
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full rounded-xl border border-border/60 bg-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                onClick={() => setIsExpanded((current) => !current)}
              >
                {isExpanded ? 'Ver menos' : 'Ver mais'}
              </Button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
