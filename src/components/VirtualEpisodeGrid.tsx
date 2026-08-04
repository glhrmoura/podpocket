'use client';

import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { Episode } from '@/types/episode';
import { useCatalogColumns } from '@/hooks/use-catalog-columns';

import { EpisodeCard } from '@/components/EpisodeCard';

interface VirtualEpisodeGridProps {
  episodes: Episode[];
  onSelect: (episode: Episode) => void;
}

function rowHeightForColumns(columns: number) {
  if (columns >= 4) return 300;
  if (columns >= 3) return 280;
  return 240;
}

export function VirtualEpisodeGrid({
  episodes,
  onSelect,
}: VirtualEpisodeGridProps) {
  const columns = useCatalogColumns();
  const parentRef = useRef<HTMLDivElement>(null);
  const rowCount = Math.ceil(episodes.length / columns);
  const rowHeight = rowHeightForColumns(columns);

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 1,
  });

  return (
    <div
      ref={parentRef}
      className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
    >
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
              className="absolute left-0 top-0 grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4 md:gap-6"
              style={{
                height: virtualRow.size,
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
