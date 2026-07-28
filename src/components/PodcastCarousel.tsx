'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { cn } from '@/lib/utils';

import { PodcastCard } from '@/components/PodcastCard';
import { Button } from '@/components/ui/button';

interface PodcastCarouselProps {
  title: string;
  podcasts: PodcastCatalogItem[];
  variant?: 'rail' | 'featured';
}

export function PodcastCarousel({
  title,
  podcasts,
  variant = 'rail',
}: PodcastCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const targetScrollRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    targetScrollRef.current = track.scrollLeft;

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
  }, [podcasts]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startScrollLeft = 0;
    let pointerId: number | null = null;

    const cancelAnimation = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const animateToTarget = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const target = Math.min(maxScroll, Math.max(0, targetScrollRef.current));
      targetScrollRef.current = target;

      const current = track.scrollLeft;
      const diff = target - current;

      if (Math.abs(diff) < 0.4) {
        track.scrollLeft = target;
        rafRef.current = null;
        return;
      }

      track.scrollLeft = current + diff * 0.22;
      rafRef.current = requestAnimationFrame(animateToTarget);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;

      cancelAnimation();
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScrollLeft = track.scrollLeft;
      targetScrollRef.current = track.scrollLeft;
      pointerId = event.pointerId;
      track.setPointerCapture(event.pointerId);
      setIsDragging(true);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || pointerId !== event.pointerId) return;

      const delta = event.clientX - startX;
      if (Math.abs(delta) > 4) {
        moved = true;
      }

      const nextLeft = startScrollLeft - delta;
      track.scrollLeft = nextLeft;
      targetScrollRef.current = nextLeft;
    };

    const release = (event: PointerEvent) => {
      if (!dragging || pointerId !== event.pointerId) return;

      dragging = false;
      pointerId = null;
      setIsDragging(false);
      targetScrollRef.current = track.scrollLeft;

      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }

      if (!moved) return;

      const preventClick = (clickEvent: MouseEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        track.removeEventListener('click', preventClick, true);
      };

      track.addEventListener('click', preventClick, true);
    };

    const onWheel = (event: WheelEvent) => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;

      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;

      if (delta === 0) return;

      const currentTarget = targetScrollRef.current;
      const atStart = currentTarget <= 0 && delta < 0;
      const atEnd = currentTarget >= maxScroll - 1 && delta > 0;

      if (atStart || atEnd) return;

      event.preventDefault();
      targetScrollRef.current = Math.min(
        maxScroll,
        Math.max(0, currentTarget + delta * 1.15)
      );

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(animateToTarget);
      }
    };

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
    track.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      cancelAnimation();
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', release);
      track.removeEventListener('pointercancel', release);
      track.removeEventListener('wheel', onWheel);
    };
  }, [podcasts]);

  const scrollByPage = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const firstItem = track.querySelector<HTMLElement>('[data-carousel-item]');
    const step = firstItem
      ? firstItem.offsetWidth + 16
      : Math.max(track.clientWidth * 0.8, 160);

    const amount =
      direction * step * Math.max(1, Math.floor(track.clientWidth / step));
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    targetScrollRef.current = Math.min(
      maxScroll,
      Math.max(0, track.scrollLeft + amount)
    );

    track.scrollTo({
      left: targetScrollRef.current,
      behavior: 'smooth',
    });
  };

  if (podcasts.length === 0) return null;

  return (
    <section className="home-section">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="home-section-title mb-0 min-w-0 flex-1">{title}</h2>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Anterior"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            className="h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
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
            className="h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="podcast-carousel">
        <div
          ref={trackRef}
          className={cn(
            'podcast-carousel-track',
            variant === 'featured' && 'podcast-carousel-track-featured',
            isDragging && 'is-dragging'
          )}
        >
          {podcasts.map((podcast, index) => (
            <div
              key={podcast.id}
              data-carousel-item
              className={cn(
                'podcast-carousel-item',
                variant === 'featured' && 'podcast-carousel-item-featured'
              )}
            >
              <PodcastCard
                podcast={podcast}
                variant={variant}
                priority={variant === 'featured' && index < 2}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
