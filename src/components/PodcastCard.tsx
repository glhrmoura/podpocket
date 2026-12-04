'use client';

import Link from 'next/link';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { cn } from '@/lib/utils';
import { CATALOG_GRID_SIZES } from '@/utils/episode-image';

import { Card, CardContent } from '@/components/ui/card';
import { LibraryButton } from '@/components/LibraryButton';
import { ImageWithFallback } from '@/components/ui/image';

type PodcastCardVariant = 'grid' | 'rail';

interface PodcastCardProps {
  podcast: PodcastCatalogItem;
  priority?: boolean;
  variant?: PodcastCardVariant;
  showImage?: boolean;
  headingLevel?: 'h2' | 'h3';
}

export function PodcastCard({
  podcast,
  priority = false,
  variant = 'grid',
  showImage = true,
  headingLevel = 'h3',
}: PodcastCardProps) {
  const Heading = headingLevel;
  const isCompact = variant === 'rail';
  const metaLabel =
    podcast.author || getCategoryLabel(podcast.category) || podcast.category;

  return (
    <div className="group relative h-full w-full">
      <Link
        href={`/podcast/${podcast.id}`}
        prefetch={false}
        className="block h-full w-full"
      >
        <Card
          className={cn(
            'isolate h-full cursor-pointer overflow-hidden rounded-3xl border border-border bg-card transition-colors group-hover:border-primary group-hover:bg-card'
          )}
        >
          <CardContent className="flex h-full flex-col overflow-hidden rounded-[inherit] p-0">
            <div className="flex h-full flex-col overflow-hidden rounded-[inherit]">
              <div className="relative aspect-square overflow-hidden rounded-t-[calc(1.5rem-1px)] bg-muted">
                {showImage ? (
                  <ImageWithFallback
                    fill
                    priority={priority}
                    src={podcast.imageUrl}
                    alt={podcast.name}
                    sizes={
                      variant === 'rail'
                        ? '(max-width: 768px) 38vw, 160px'
                        : CATALOG_GRID_SIZES
                    }
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    fallbackSize={80}
                  />
                ) : null}
              </div>
              <div
                className={cn(
                  'flex flex-1 flex-col',
                  isCompact
                    ? 'px-2 pb-2.5 pt-2.5'
                    : 'px-2.5 pb-2.5 pt-3 sm:px-3 sm:pb-3 sm:pt-4'
                )}
              >
                <p
                  className={cn(
                    'font-medium uppercase tracking-wider text-primary/80 line-clamp-1',
                    isCompact
                      ? 'mb-1 min-h-[0.75rem] text-[9px] leading-none'
                      : 'mb-1 min-h-[1rem] text-[10px] leading-none sm:mb-1.5 sm:min-h-[1.125rem] sm:text-xs',
                    !metaLabel && 'invisible'
                  )}
                >
                  {metaLabel || '\u00a0'}
                </p>
                <Heading
                  className={cn(
                    'font-semibold tracking-tight leading-snug line-clamp-2 group-hover:text-primary transition-colors',
                    isCompact
                      ? 'min-h-[2.5rem] text-sm'
                      : 'mb-1 min-h-[2.5rem] text-sm sm:mb-1.5 sm:min-h-[3.25rem] sm:text-lg'
                  )}
                >
                  {podcast.name}
                </Heading>
                {variant === 'grid' && podcast.description ? (
                  <p className="mt-0 hidden min-h-[2.5rem] text-sm text-muted-foreground leading-relaxed sm:line-clamp-2">
                    {podcast.description}
                  </p>
                ) : variant === 'grid' ? (
                  <p
                    className="mt-0 hidden min-h-[2.5rem] text-sm sm:block"
                    aria-hidden
                  />
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
      <div className="absolute right-2 top-2 z-10">
        <LibraryButton
          podcast={podcast}
          className="h-8 w-8 border-border/60 bg-background/80 backdrop-blur-sm"
        />
      </div>
    </div>
  );
}
