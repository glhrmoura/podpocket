'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { Episode } from '@/types/episode';
import { useCatalogColumns } from '@/hooks/use-catalog-columns';
import { useIsMobileViewport } from '@/hooks/use-is-mobile-viewport';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

import { EpisodeCard } from '@/components/EpisodeCard';

interface VirtualEpisodeGridProps {
  episodes: Episode[];
  onSelect: (episode: Episode) => void;
  header?: ReactNode;
}

const ROW_GAP = 16;
const FIRST_PAINT_EPISODES = 12;
const DESKTOP_PAGE_SIZE = 24;
const MOBILE_EAGER_EPISODES = 2;
const DESKTOP_EAGER_EPISODES = 4;
const FIRST_PAINT_RECT = { width: 390, height: 844 };

function contentHeightForColumns(columns: number) {
  if (columns >= 4) return 304;
  if (columns >= 3) return 284;
  return 260;
}

function EpisodeGridRows({
  episodes,
  onSelect,
}: Omit<VirtualEpisodeGridProps, 'header'>) {
  return (
    <div className="catalog-grid">
      {episodes.map((episode, index) => (
        <EpisodeCard
          key={episode.id || `${episode.audioUrl}-${index}`}
          episode={episode}
          onClick={onSelect}
          eager={index < DESKTOP_EAGER_EPISODES}
          firstScreen={index < FIRST_PAINT_EPISODES}
          priority={index === 0}
        />
      ))}
    </div>
  );
}

function MobileVirtualEpisodeGrid({
  episodes,
  onSelect,
  header,
}: VirtualEpisodeGridProps) {
  const columns = useCatalogColumns();
  const parentRef = useRef<HTMLDivElement>(null);
  const rowCount = Math.ceil(episodes.length / columns);
  const rowHeight = contentHeightForColumns(columns) + ROW_GAP;

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 1,
    initialRect: FIRST_PAINT_RECT,
  });

  return (
    <div
      ref={parentRef}
      className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
    >
      {header}
      <div
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * columns;
          const rowEpisodes = episodes.slice(startIndex, startIndex + columns);

          return (
            <div
              key={virtualRow.key}
              className="absolute left-0 top-0 grid w-full grid-cols-2 gap-x-3 sm:gap-x-4"
              style={{
                height: virtualRow.size,
                paddingBottom: ROW_GAP,
                boxSizing: 'border-box',
                transform: `translateY(${virtualRow.start}px)`,
                contentVisibility: 'auto',
                containIntrinsicSize: `${virtualRow.size}px`,
              }}
            >
              {rowEpisodes.map((episode, columnIndex) => {
                const index = startIndex + columnIndex;

                return (
                  <EpisodeCard
                    key={episode.id || `${episode.audioUrl}-${index}`}
                    episode={episode}
                    onClick={onSelect}
                    eager={index < MOBILE_EAGER_EPISODES}
                    firstScreen={index < FIRST_PAINT_EPISODES}
                    priority={index === 0}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DesktopEpisodeGrid({
  episodes,
  onSelect,
}: Omit<VirtualEpisodeGridProps, 'header'>) {
  const [count, setCount] = useState(FIRST_PAINT_EPISODES);

  useEffect(() => {
    setCount(FIRST_PAINT_EPISODES);
  }, [episodes]);

  const hasMore = count < episodes.length;
  const loadMoreRef = useInfiniteScroll({
    enabled: hasMore,
    onLoadMore: () => setCount((current) => current + DESKTOP_PAGE_SIZE),
    rootMargin: '600px 0px',
  });

  return (
    <>
      <EpisodeGridRows
        episodes={episodes.slice(0, count)}
        onSelect={onSelect}
      />
      {hasMore ? (
        <div ref={loadMoreRef} className="h-1 w-full" aria-hidden />
      ) : null}
    </>
  );
}

export function VirtualEpisodeGrid({
  episodes,
  onSelect,
  header,
}: VirtualEpisodeGridProps) {
  const isMobile = useIsMobileViewport();

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col md:hidden">
        {isMobile !== false ? (
          <MobileVirtualEpisodeGrid
            episodes={episodes}
            onSelect={onSelect}
            header={header}
          />
        ) : null}
      </div>
      <div className="hidden md:block">
        {isMobile !== true ? (
          <>
            {header}
            <DesktopEpisodeGrid episodes={episodes} onSelect={onSelect} />
          </>
        ) : null}
      </div>
    </>
  );
}
