'use client';

import Link from 'next/link';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { cn } from '@/lib/utils';

import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

type PodcastCardVariant = 'grid' | 'rail' | 'featured';

interface PodcastCardProps {
  podcast: PodcastCatalogItem;
  priority?: boolean;
  variant?: PodcastCardVariant;
}

export function PodcastCard({
  podcast,
  priority = false,
  variant = 'grid',
}: PodcastCardProps) {
  const isCompact = variant === 'rail' || variant === 'featured';

  return (
    <Link
      href={`/podcast/${podcast.id}`}
      className={cn('group block h-full', isCompact && 'h-auto')}
    >
      <Card
        className={cn(
          'isolate h-full cursor-pointer overflow-hidden rounded-3xl border border-border/50 bg-card/40 backdrop-blur-sm shadow-none transition-colors hover:border-primary hover:bg-card/70',
          isCompact && 'h-auto'
        )}
      >
        <CardContent className="p-0 overflow-hidden rounded-[inherit]">
          <div className="flex h-full flex-col overflow-hidden rounded-[inherit]">
            <div className="relative aspect-square overflow-hidden rounded-t-[calc(1.5rem-1px)] bg-muted">
              <ImageWithFallback
                fill
                priority={priority}
                src={podcast.imageUrl}
                alt={podcast.name}
                sizes={
                  variant === 'featured'
                    ? '(max-width: 768px) 44vw, 220px'
                    : variant === 'rail'
                      ? '(max-width: 768px) 38vw, 160px'
                      : '(max-width: 768px) 50vw, 25vw'
                }
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fallbackSize={80}
              />
            </div>
            <div
              className={cn(
                'flex flex-col flex-grow',
                variant === 'featured'
                  ? 'px-3 pb-3 pt-3'
                  : variant === 'rail'
                    ? 'px-2 pb-2.5 pt-2.5'
                    : 'px-2.5 pb-2.5 pt-3 sm:px-3 sm:pb-3 sm:pt-4'
              )}
            >
              {podcast.author || podcast.category ? (
                <p
                  className={cn(
                    'font-medium uppercase tracking-wider text-primary/80 line-clamp-1',
                    variant === 'rail'
                      ? 'mb-1 text-[9px]'
                      : 'mb-1 text-[10px] sm:mb-1.5 sm:text-xs'
                  )}
                >
                  {podcast.author || getCategoryLabel(podcast.category)}
                </p>
              ) : null}
              <h3
                className={cn(
                  'font-semibold tracking-tight leading-snug line-clamp-2 group-hover:text-primary transition-colors',
                  variant === 'featured'
                    ? 'text-base sm:text-lg'
                    : variant === 'rail'
                      ? 'text-sm'
                      : 'mb-1 text-sm sm:mb-1.5 sm:text-lg'
                )}
              >
                {podcast.name}
              </h3>
              {variant === 'grid' && podcast.description ? (
                <p className="mt-0 hidden text-sm text-muted-foreground leading-relaxed sm:line-clamp-2">
                  {podcast.description}
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
