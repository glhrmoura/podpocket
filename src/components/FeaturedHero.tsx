'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image';

const AUTOPLAY_MS = 5000;
const TRANSITION_MS = 500;
const COUNTDOWN_RADIUS = 16;
const COUNTDOWN_CIRCUMFERENCE = 2 * Math.PI * COUNTDOWN_RADIUS;

interface FeaturedHeroProps {
  podcasts: PodcastCatalogItem[];
}

interface FeaturedCountdownProps {
  active: boolean;
  onComplete: () => void;
}

function FeaturedCountdown({ active, onComplete }: FeaturedCountdownProps) {
  const ringRef = useRef<SVGCircleElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const remainingRef = useRef(AUTOPLAY_MS);
  const onCompleteRef = useRef(onComplete);

  onCompleteRef.current = onComplete;

  const paint = (remainingMs: number) => {
    const progress = Math.max(0, Math.min(1, remainingMs / AUTOPLAY_MS));
    const seconds = Math.max(1, Math.ceil(remainingMs / 1000));

    if (ringRef.current) {
      ringRef.current.style.strokeDashoffset = String(
        COUNTDOWN_CIRCUMFERENCE * (1 - progress)
      );
    }

    if (valueRef.current) {
      valueRef.current.textContent = String(seconds);
    }
  };

  useEffect(() => {
    remainingRef.current = AUTOPLAY_MS;
    paint(AUTOPLAY_MS);

    if (!active) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        last = now;
        frame = window.requestAnimationFrame(tick);
        return;
      }

      const delta = now - last;
      last = now;
      const next = remainingRef.current - delta;

      if (next <= 0) {
        remainingRef.current = AUTOPLAY_MS;
        paint(AUTOPLAY_MS);
        onCompleteRef.current();
        return;
      }

      remainingRef.current = next;
      paint(next);
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active]);

  return (
    <div className="featured-hero-countdown" aria-hidden>
      <svg viewBox="0 0 40 40" className="featured-hero-countdown-ring">
        <circle
          cx="20"
          cy="20"
          r={COUNTDOWN_RADIUS}
          className="featured-hero-countdown-track"
        />
        <circle
          ref={ringRef}
          cx="20"
          cy="20"
          r={COUNTDOWN_RADIUS}
          className="featured-hero-countdown-indicator"
          style={{
            strokeDasharray: COUNTDOWN_CIRCUMFERENCE,
            strokeDashoffset: 0,
          }}
        />
      </svg>
      <span ref={valueRef} className="featured-hero-countdown-value">
        {Math.ceil(AUTOPLAY_MS / 1000)}
      </span>
    </div>
  );
}

export function FeaturedHero({ podcasts }: FeaturedHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);
  const stepRef = useRef<(direction: -1 | 1) => void>(() => undefined);
  const count = podcasts.length;
  const canLoop = count > 1;

  const loopSlides = useMemo(() => {
    if (!canLoop) return podcasts;
    return [...podcasts, ...podcasts, ...podcasts];
  }, [podcasts, canLoop]);

  const [index, setIndex] = useState(canLoop ? count : 0);
  const [animate, setAnimate] = useState(true);

  const logicalIndex = canLoop ? ((index % count) + count) % count : 0;

  const unlock = () => {
    lockRef.current = false;
  };

  const finishStep = (nextIndex: number) => {
    const needsReset = canLoop && (nextIndex < count || nextIndex >= count * 2);

    window.setTimeout(() => {
      if (needsReset) {
        setAnimate(false);
        const resetIndex =
          nextIndex >= count * 2 ? nextIndex - count : nextIndex + count;
        setIndex(resetIndex);

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setAnimate(true);
            unlock();
          });
        });
        return;
      }

      unlock();
    }, TRANSITION_MS);
  };

  const step = (direction: -1 | 1) => {
    if (!canLoop) return;
    if (lockRef.current) return;

    lockRef.current = true;
    setAnimate(true);
    setIndex((current) => {
      const nextIndex = current + direction;
      finishStep(nextIndex);
      return nextIndex;
    });
  };

  stepRef.current = step;

  useEffect(() => {
    lockRef.current = false;
    setAnimate(true);
    setIndex(canLoop ? count : 0);
  }, [count, canLoop]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !canLoop) return;

    let startX = 0;
    let tracking = false;
    let moved = false;
    let pointerId: number | null = null;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      tracking = true;
      moved = false;
      startX = event.clientX;
      pointerId = event.pointerId;
      stage.setPointerCapture(event.pointerId);
    };

    const onDragStart = (event: DragEvent) => {
      event.preventDefault();
    };

    const onSelectStart = (event: Event) => {
      event.preventDefault();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!tracking || pointerId !== event.pointerId) return;
      if (Math.abs(event.clientX - startX) > 8) {
        moved = true;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!tracking || pointerId !== event.pointerId) return;

      tracking = false;
      pointerId = null;

      if (stage.hasPointerCapture(event.pointerId)) {
        stage.releasePointerCapture(event.pointerId);
      }

      const delta = event.clientX - startX;

      if (moved && Math.abs(delta) > 40) {
        stepRef.current(delta < 0 ? 1 : -1);

        const preventClick = (clickEvent: MouseEvent) => {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          stage.removeEventListener('click', preventClick, true);
        };

        stage.addEventListener('click', preventClick, true);
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('dragstart', onDragStart);
    stage.addEventListener('selectstart', onSelectStart);

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('dragstart', onDragStart);
      stage.removeEventListener('selectstart', onSelectStart);
    };
  }, [canLoop]);

  if (count === 0) return null;

  const active = podcasts[logicalIndex];

  return (
    <section className="home-section">
      {canLoop ? (
        <div className="mb-3 flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Anterior"
            onClick={() => step(-1)}
            className="h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Próximo"
            onClick={() => step(1)}
            className="h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      <div className="featured-hero">
        <div ref={stageRef} className="featured-hero-stage">
          {loopSlides.map((podcast, slideIndex) => {
            const offset = slideIndex - index;
            const isActive = offset === 0;

            return (
              <Link
                key={`${podcast.id}-${slideIndex}`}
                href={`/podcast/${podcast.id}`}
                className={cn(
                  'featured-hero-slide',
                  isActive && 'is-active',
                  offset === -1 && 'is-prev',
                  offset === 1 && 'is-next',
                  Math.abs(offset) > 1 && 'is-hidden',
                  !animate && 'is-instant'
                )}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                style={{
                  transform: `translateX(calc(-50% + ${offset * 70}%)) scale(${isActive ? 1 : 0.86})`,
                  zIndex: isActive ? 3 : Math.abs(offset) === 1 ? 2 : 1,
                }}
              >
                <div className="featured-hero-media">
                  <ImageWithFallback
                    fill
                    priority={slideIndex >= count && slideIndex < count + 2}
                    src={podcast.imageUrl}
                    alt={podcast.name}
                    sizes="(max-width: 768px) 88vw, 720px"
                    className="object-cover"
                    fallbackSize={96}
                  />
                  <div className="featured-hero-overlay" />
                </div>
                {canLoop ? (
                  <FeaturedCountdown
                    active={isActive}
                    onComplete={() => stepRef.current(1)}
                  />
                ) : null}
                <div className="featured-hero-copy">
                  {(podcast.author || podcast.category) && (
                    <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-primary sm:text-xs">
                      {podcast.author || getCategoryLabel(podcast.category)}
                    </p>
                  )}
                  <h3 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
                    {podcast.name}
                  </h3>
                  {podcast.description ? (
                    <p className="mt-2 line-clamp-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                      {podcast.description}
                    </p>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>

        <span className="sr-only">Destaque atual: {active?.name}</span>
      </div>
    </section>
  );
}
