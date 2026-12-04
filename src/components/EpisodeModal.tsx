'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, Clock, CalendarDays, X } from 'lucide-react';
import { usePlayerPlayback } from '@/contexts/player-context';
import { Episode } from '@/types/episode';
import { formatDuration, formatPubDate } from '@/utils/format';
import { formatEpisodeDescription } from '@/utils/text';
import { Button } from '@/components/ui/button';
import { resizedEpisodeImage } from '@/utils/episode-image';
import { ImageWithFallback } from '@/components/ui/image';
import { WatchLaterButton } from '@/components/WatchLaterButton';
import { cn } from '@/lib/utils';
import { useEpisodeDescription } from '@/hooks/use-episode-description';

interface EpisodeModalProps {
  episode: Episode | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EpisodeModal({ episode, isOpen, onClose }: EpisodeModalProps) {
  const { currentEpisode, play, pause, isPlaying } = usePlayerPlayback();
  const [isExpanded, setIsExpanded] = useState(false);
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  onCloseRef.current = onClose;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIsExpanded(false);
    setLockedHeight(null);
  }, [episode?.id]);

  useEffect(() => {
    if (!isOpen) {
      setIsExpanded(false);
      setLockedHeight(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };

    const html = document.documentElement;
    const { body } = document;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [isOpen]);

  const description = useEpisodeDescription(episode);

  const descriptionHtml = useMemo(
    () => formatEpisodeDescription(description),
    [description]
  );

  if (!mounted || !episode || !isOpen) return null;

  const isCurrentEpisode = currentEpisode?.id === episode.id;
  const isEpisodePlaying = isCurrentEpisode && isPlaying;

  const handlePlayPause = () => {
    if (isEpisodePlaying) {
      pause();
    } else {
      play(description ? { ...episode, description } : episode);
      onClose();
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleToggleDescription = () => {
    if (!isExpanded && panelRef.current) {
      setLockedHeight(panelRef.current.getBoundingClientRect().height);
      setIsExpanded(true);
      return;
    }

    setIsExpanded(false);
    setLockedHeight(null);
  };

  return createPortal(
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
        ref={panelRef}
        className="relative flex max-h-[90dvh] w-full flex-col overflow-hidden overscroll-none rounded-3xl border border-border bg-background md:max-w-3xl"
        style={lockedHeight ? { height: lockedHeight } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute right-3 top-3 z-10 md:right-4 md:top-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-9 w-9 rounded-full border border-border bg-background/90 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y max-md:[scrollbar-width:none] max-md:[-ms-overflow-style:none] max-md:[&::-webkit-scrollbar]:hidden md:[&::-webkit-scrollbar]:w-[5px] md:[&::-webkit-scrollbar-track]:bg-transparent md:[&::-webkit-scrollbar-thumb]:bg-primary/70">
          <div className="flex flex-col gap-6 p-5 pt-14 md:gap-8 md:p-8 md:pt-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-8">
              <div className="mx-auto w-44 shrink-0 sm:w-52 md:mx-0 md:w-56">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
                  <ImageWithFallback
                    fill
                    src={resizedEpisodeImage({
                      podcastId: episode.podcastId,
                      episodeId: episode.id,
                      imageUrl: episode.imageUrl,
                    })}
                    fallbackSrc={episode.imageUrl}
                    sizes="224px"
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

                <div className="flex gap-2">
                  <Button
                    size="lg"
                    className="h-12 min-w-0 flex-1 rounded-2xl text-base font-semibold"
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
                  <WatchLaterButton
                    episode={episode}
                    className="h-12 w-12 shrink-0 rounded-2xl"
                  />
                </div>
              </div>
            </div>

            <section className="space-y-3">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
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
                onClick={handleToggleDescription}
              >
                {isExpanded ? 'Ver menos' : 'Ver mais'}
              </Button>
            </section>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
