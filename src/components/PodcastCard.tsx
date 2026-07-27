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
      <Card className="media-card cursor-pointer border-0 bg-transparent shadow-none hover:shadow-none hover:translate-y-0">
        <CardContent className="p-0">
          <div className="flex flex-col h-full">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted ring-1 ring-border/50">
              <ImageWithFallback
                fill
                priority={priority}
                src={podcast.imageUrl}
                alt={podcast.name}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fallbackSize={80}
              />
            </div>
            <div className="pt-4 px-0.5 flex flex-col flex-grow">
              {podcast.author || podcast.category ? (
                <p className="text-xs font-medium uppercase tracking-wider text-primary/80 mb-1.5 line-clamp-1">
                  {podcast.author || getCategoryLabel(podcast.category)}
                </p>
              ) : null}
              <h3 className="text-lg font-semibold tracking-tight leading-snug mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
                {podcast.name}
              </h3>
              {podcast.description ? (
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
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
