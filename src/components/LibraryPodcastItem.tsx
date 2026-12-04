'use client';

import Link from 'next/link';
import { Library } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { togglePodcastLibrary } from '@/utils/podcast-library';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface LibraryPodcastItemProps {
  podcast: PodcastCatalogItem;
}

export function LibraryPodcastItem({ podcast }: LibraryPodcastItemProps) {
  const href = `/podcast/${podcast.id}`;
  const categoryLabel = getCategoryLabel(podcast.category) || podcast.category;
  const author =
    podcast.author && podcast.author !== podcast.name ? podcast.author : '';

  return (
    <div className="group relative h-full w-full">
      <Link href={href} className="block h-full w-full">
        <Card className="media-card isolate h-full overflow-hidden">
          <CardContent className="flex h-full flex-col p-0">
            <div className="relative aspect-square overflow-hidden bg-muted">
              <ImageWithFallback
                fill
                src={podcast.imageUrl}
                alt={podcast.name}
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fallbackSize={80}
              />
            </div>
            <div className="flex flex-1 flex-col gap-1 px-2.5 pb-2.5 pt-3 sm:gap-1.5 sm:px-3 sm:pb-3 sm:pt-4">
              {categoryLabel ? (
                <p className="truncate text-[10px] font-medium uppercase tracking-wider text-primary sm:text-xs">
                  {categoryLabel}
                </p>
              ) : null}
              <h2 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary sm:text-base">
                {podcast.name}
              </h2>
              {author ? (
                <p className="truncate text-xs text-muted-foreground sm:text-sm">
                  {author}
                </p>
              ) : null}
              {podcast.description ? (
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {podcast.description}
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </Link>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="absolute right-2 top-2 z-10 h-8 w-8 rounded-xl border border-border bg-background text-primary"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          togglePodcastLibrary(podcast);
        }}
        aria-label="Remover da biblioteca"
      >
        <Library className="h-4 w-4" />
      </Button>
    </div>
  );
}
