'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';

import { Episode } from '@/types/episode';
import { useCatalogColumns } from '@/hooks/use-catalog-columns';

import { EpisodeCard } from '@/components/EpisodeCard';

interface VirtualEpisodeGridProps {
  episodes: Episode[];
  onSelect: (episode: Episode) => void;
}

export function VirtualEpisodeGrid({
  episodes,
  onSelect,
}: VirtualEpisodeGridProps) {
  const columns = useCatalogColumns();
  const listRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const rowCount = Math.ceil(episodes.length / columns);

  useLayoutEffect(() => {
    const node = listRef.current;
    if (!node) return;

    const update = () => {
      setScrollMargin(node.offsetTop);
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(document.documentElement);

    return () => observer.disconnect();
  }, [episodes.length, columns]);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 320,
    overscan: 3,
    scrollMargin,
  });

  return (
    <div
      ref={listRef}
      className="relative w-full"
      style={{ height: virtualizer.getTotalSize() }}
    >
      {virtualizer.getVirtualItems().map((virtualRow) => {
        const startIndex = virtualRow.index * columns;
        const rowEpisodes = episodes.slice(startIndex, startIndex + columns);

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            className="catalog-grid absolute left-0 top-0 w-full pb-4 sm:pb-5 md:pb-6"
            style={{
              transform: `translateY(${
                virtualRow.start - virtualizer.options.scrollMargin
              }px)`,
            }}
          >
            {rowEpisodes.map((episode, columnIndex) => {
              const index = startIndex + columnIndex;

              return (
                <EpisodeCard
                  key={episode.id || `${episode.audioUrl}-${index}`}
                  episode={episode}
                  index={index}
                  onClick={onSelect}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
