'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { cn } from '@/lib/utils';
import { useNearViewport } from '@/hooks/use-near-viewport';

import { PodcastCard } from '@/components/PodcastCard';
import { CategorySeeMoreCard } from '@/components/CategorySeeMoreCard';
import { Button } from '@/components/ui/button';

interface PodcastCarouselProps {
  title: string;
  podcasts: PodcastCatalogItem[];
  category?: string;
}

export function PodcastCarousel({
  title,
  podcasts,
  category,
}: PodcastCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [sectionRef, nearViewport] = useNearViewport<HTMLElement>();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateControls = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      setCanPrev(track.scrollLeft > 4);
      setCanNext(maxScroll > 4 && track.scrollLeft < maxScroll - 4);
    };

    updateControls();
    track.addEventListener('scroll', updateControls, { passive: true });

    const observer = new ResizeObserver(updateControls);
    observer.observe(track);

    return () => {
      track.removeEventListener('scroll', updateControls);
      observer.disconnect();
    };
  }, [podcasts, category]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startScrollLeft = 0;
    let pointerId: number | null = null;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;

      dragging = true;
      moved = false;
      startX = event.clientX;
      startScrollLeft = track.scrollLeft;
      pointerId = event.pointerId;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || pointerId !== event.pointerId) return;

      const delta = event.clientX - startX;
      if (!moved && Math.abs(delta) > 4) {
        moved = true;
        track.setPointerCapture(event.pointerId);
        setIsDragging(true);
      }

      if (!moved) return;

      track.scrollLeft = startScrollLeft - delta;
    };

    const release = (event: PointerEvent) => {
      if (!dragging || pointerId !== event.pointerId) return;

      const didDrag = moved;
      dragging = false;
      pointerId = null;
      setIsDragging(false);

      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }

      if (!didDrag) return;

      const preventClick = (clickEvent: MouseEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        track.removeEventListener('click', preventClick, true);
      };

      track.addEventListener('click', preventClick, true);
    };

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);

    return () => {
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', release);
      track.removeEventListener('pointercancel', release);
    };
  }, [podcasts, category]);

  const scrollByPage = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const firstItem = track.querySelector<HTMLElement>('[data-carousel-item]');
    const step = firstItem
      ? firstItem.offsetWidth + 16
      : Math.max(track.clientWidth * 0.8, 160);

    track.scrollBy({
      left:
        direction * step * Math.max(1, Math.floor(track.clientWidth / step)),
      behavior: 'smooth',
    });
  };

  if (podcasts.length === 0) return null;

  return (
    <section ref={sectionRef} className="home-section">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="home-section-title mb-0 min-w-0 flex-1">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Anterior"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            className="h-9 w-9 rounded-xl border border-border bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Próximo"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            className="h-9 w-9 rounded-xl border border-border bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="podcast-carousel">
        <div
          ref={trackRef}
          className={cn('podcast-carousel-track', isDragging && 'is-dragging')}
        >
          {podcasts.map((podcast) => (
            <div
              key={podcast.id}
              data-carousel-item
              className="podcast-carousel-item"
            >
              <PodcastCard
                podcast={podcast}
                variant="rail"
                showImage={nearViewport}
              />
            </div>
          ))}
          {category ? (
            <div data-carousel-item className="podcast-carousel-item">
              <CategorySeeMoreCard category={category} label={title} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
