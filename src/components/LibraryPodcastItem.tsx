'use client';

import Link from 'next/link';
import { Library, Trash2 } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { togglePodcastLibrary } from '@/utils/podcastLibrary';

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

  const handleRemove = () => {
    togglePodcastLibrary(podcast);
  };

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 transition-colors md:hidden">
        <Link href={href} className="flex items-start gap-3.5">
          <span className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
            <ImageWithFallback
              fill
              src={podcast.imageUrl}
              alt={podcast.name}
              className="object-cover"
              fallbackSize={40}
            />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
            {categoryLabel ? (
              <span className="truncate text-[11px] font-medium uppercase tracking-wider text-primary">
                {categoryLabel}
              </span>
            ) : null}
            <span className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-foreground">
              {podcast.name}
            </span>
            {author ? (
              <span className="truncate text-xs text-muted-foreground">
                {author}
              </span>
            ) : null}
          </span>
        </Link>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-10 w-10 rounded-xl border border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-destructive"
            onClick={handleRemove}
            aria-label="Remover da biblioteca"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button asChild className="h-10 rounded-xl px-4 text-sm font-semibold">
            <Link href={href}>Abrir</Link>
          </Button>
        </div>
      </div>

      <Card className="media-card group relative hidden flex-col md:flex">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="absolute right-2 top-2 z-10 h-8 w-8 rounded-xl border border-border bg-background text-primary"
          onClick={handleRemove}
          aria-label="Remover da biblioteca"
        >
          <Library className="h-4 w-4" />
        </Button>
        <Link href={href} className="flex h-full flex-col">
          <CardContent className="flex h-full flex-col p-0">
            <div className="relative aspect-square overflow-hidden bg-muted">
              <ImageWithFallback
                fill
                src={podcast.imageUrl}
                alt={podcast.name}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fallbackSize={80}
              />
            </div>
            <div className="flex flex-grow flex-col gap-1.5 p-4">
              {categoryLabel ? (
                <p className="truncate text-xs font-medium uppercase tracking-wider text-primary">
                  {categoryLabel}
                </p>
              ) : null}
              <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
                {podcast.name}
              </h3>
              {author ? (
                <p className="truncate text-sm text-muted-foreground">{author}</p>
              ) : null}
            </div>
          </CardContent>
        </Link>
      </Card>
    </div>
  );
}
