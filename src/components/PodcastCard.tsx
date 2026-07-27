'use client';

import Link from 'next/link';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';

import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface PodcastCardProps {
  podcast: PodcastCatalogItem;
  priority?: boolean;
}

export function PodcastCard({ podcast, priority = false }: PodcastCardProps) {
  return (
    <Link href={`/podcast/${podcast.id}`} className="group block h-full">
      <Card className="isolate h-full cursor-pointer overflow-hidden rounded-3xl border border-border/50 bg-card/40 backdrop-blur-sm shadow-none transition-colors hover:border-primary hover:bg-card/70">
        <CardContent className="p-0 overflow-hidden rounded-[inherit]">
          <div className="flex h-full flex-col overflow-hidden rounded-[inherit]">
            <div className="relative aspect-square overflow-hidden rounded-t-[calc(1.5rem-1px)] bg-muted">
              <ImageWithFallback
                fill
                priority={priority}
                src={podcast.imageUrl}
                alt={podcast.name}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fallbackSize={80}
              />
            </div>
            <div className="px-2.5 pb-2.5 pt-3 sm:px-3 sm:pb-3 sm:pt-4 flex flex-col flex-grow">
              {podcast.author || podcast.category ? (
                <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-primary/80 mb-1 sm:mb-1.5 line-clamp-1">
                  {podcast.author || getCategoryLabel(podcast.category)}
                </p>
              ) : null}
              <h3 className="text-sm sm:text-lg font-semibold tracking-tight leading-snug mb-1 sm:mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
                {podcast.name}
              </h3>
              {podcast.description ? (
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
