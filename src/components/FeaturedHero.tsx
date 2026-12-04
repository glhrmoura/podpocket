'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { cleanPodcastDescription } from '@/utils/podcastDescription';
import { cn } from '@/lib/utils';
import { whenPageSettled, whenUserEngaged } from '@/utils/idle';
import { usePageIdle } from '@/hooks/use-page-idle';

import { buttonVariants } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image';

const AUTOPLAY_MS = 7000;
const SWIPE_THRESHOLD = 40;
const COVER_SIZES = '(max-width: 767px) 192px, (max-width: 1023px) 256px, 288px';

interface FeaturedHeroProps {
  podcasts: PodcastCatalogItem[];
}

function useAutoplayReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    void whenPageSettled()
      .then(whenUserEngaged)
      .then(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
}

function useSwipe(
  ref: React.RefObject<HTMLElement>,
  enabled: boolean,
  onSwipe: (direction: -1 | 1) => void
) {
  const onSwipeRef = useRef(onSwipe);
  onSwipeRef.current = onSwipe;

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;

    let startX = 0;
    let pointerId: number | null = null;
    let moved = false;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      moved = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId !== event.pointerId || moved) return;
      if (Math.abs(event.clientX - startX) > 8) {
        moved = true;
        node.setPointerCapture(event.pointerId);
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      pointerId = null;

      if (node.hasPointerCapture(event.pointerId)) {
        node.releasePointerCapture(event.pointerId);
      }

      if (!moved) return;

      const delta = event.clientX - startX;
      if (Math.abs(delta) > SWIPE_THRESHOLD) {
        onSwipeRef.current(delta < 0 ? 1 : -1);
      }

      const preventClick = (clickEvent: MouseEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
      };
      node.addEventListener('click', preventClick, { capture: true, once: true });
      window.setTimeout(
        () => node.removeEventListener('click', preventClick, true),
        0
      );
    };

    const preventDrag = (event: Event) => event.preventDefault();

    node.addEventListener('pointerdown', onPointerDown);
    node.addEventListener('pointermove', onPointerMove);
    node.addEventListener('pointerup', onPointerUp);
    node.addEventListener('pointercancel', onPointerUp);
    node.addEventListener('dragstart', preventDrag);

    return () => {
      node.removeEventListener('pointerdown', onPointerDown);
      node.removeEventListener('pointermove', onPointerMove);
      node.removeEventListener('pointerup', onPointerUp);
      node.removeEventListener('pointercancel', onPointerUp);
      node.removeEventListener('dragstart', preventDrag);
    };
  }, [ref, enabled]);
}

export function FeaturedHero({ podcasts }: FeaturedHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const count = podcasts.length;
  const canRotate = count > 1;
  const [index, setIndex] = useState(0);
  const [changed, setChanged] = useState(false);
  const [paused, setPaused] = useState(false);
  const autoplayReady = useAutoplayReady();
  const pageIdle = usePageIdle();
  const live = canRotate && autoplayReady;

  const goTo = useCallback(
    (next: number) => {
      if (!canRotate) return;
      setIndex(((next % count) + count) % count);
      setChanged(true);
    },
    [canRotate, count]
  );

  const step = useCallback(
    (direction: -1 | 1) => goTo(index + direction),
    [goTo, index]
  );

  useSwipe(stageRef, canRotate, step);

  if (count === 0) return null;

  return (
    <section
      className="home-section"
      aria-roledescription="carrossel"
      aria-label="Podcasts em destaque"
    >
      <div
        ref={stageRef}
        className="featured-billboard group"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setPaused(true);
        }}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setPaused(false);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
        }}
      >
        {podcasts.map((podcast, slideIndex) => {
          const isActive = slideIndex === index;
          if (!pageIdle && !isActive) return null;

          const href = `/podcast/${podcast.id}`;
          const eyebrow = [
            getCategoryLabel(podcast.category) || podcast.category,
            podcast.author,
          ]
            .filter(Boolean)
            .join(' · ');
          const description = cleanPodcastDescription(podcast.description);
          const first = slideIndex === 0;

          return (
            <div
              key={podcast.id}
              className={cn(
                'featured-slide',
                isActive && 'is-active',
                isActive && changed && 'is-entering',
                isActive && live && 'is-live'
              )}
              role="group"
              aria-roledescription="destaque"
              aria-label={`${slideIndex + 1} de ${count}: ${podcast.name}`}
              aria-hidden={!isActive}
            >
              <div className="featured-backdrop" aria-hidden>
                <ImageWithFallback
                  fill
                  src={podcast.imageUrl}
                  alt=""
                  sizes={COVER_SIZES}
                  optimized
                  priority={first}
                  className="featured-backdrop-image object-cover"
                  fallbackSize={96}
                />
              </div>
              <div className="featured-scrim" aria-hidden />

              <div className="featured-content">
                <div className="featured-copy">
                  {eyebrow ? <p className="featured-eyebrow">{eyebrow}</p> : null}
                  <h2 className="featured-title">{podcast.name}</h2>
                  {description ? (
                    <p className="featured-description">{description}</p>
                  ) : null}
                  <Link
                    href={href}
                    tabIndex={isActive ? 0 : -1}
                    className={cn(
                      buttonVariants({ size: 'lg' }),
                      'featured-cta'
                    )}
                  >
                    Ver episódios
                  </Link>
                </div>

                <Link
                  href={href}
                  tabIndex={-1}
                  aria-hidden
                  className="featured-cover"
                >
                  <ImageWithFallback
                    fill
                    priority={first}
                    src={podcast.imageUrl}
                    alt=""
                    sizes={COVER_SIZES}
                    optimized
                    className="object-cover"
                    fallbackSize={64}
                  />
                </Link>
              </div>
            </div>
          );
        })}

        {canRotate ? (
          <>
            <button
              type="button"
              className="featured-arrow left-3"
              onClick={() => step(-1)}
              aria-label="Destaque anterior"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="featured-arrow right-3"
              onClick={() => step(1)}
              aria-label="Próximo destaque"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="featured-indicators">
              {podcasts.map((podcast, dotIndex) => {
                const isActive = dotIndex === index;

                return (
                  <button
                    key={podcast.id}
                    type="button"
                    className="featured-indicator"
                    onClick={() => goTo(dotIndex)}
                    aria-label={`Mostrar ${podcast.name}`}
                    aria-current={isActive}
                  >
                    <span
                      className={cn(
                        'featured-indicator-track',
                        isActive && 'is-active'
                      )}
                    >
                      {isActive && live ? (
                        <span
                          key={index}
                          className="featured-indicator-fill"
                          style={{
                            animationDuration: `${AUTOPLAY_MS}ms`,
                            animationPlayState: paused ? 'paused' : 'running',
                          }}
                          onAnimationEnd={() => goTo(index + 1)}
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
