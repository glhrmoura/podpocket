'use client';

import Link from 'next/link';

import { PodcastCatalogItem } from '@/types/podcast-catalog';

import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface PodcastCardProps {
  podcast: PodcastCatalogItem;
}

export function PodcastCard({ podcast }: PodcastCardProps) {
  return (
    <Link href={`/podcast/${podcast.id}`} className="group block h-full">
      <Card className="media-card cursor-pointer border-0 bg-transparent shadow-none hover:shadow-none hover:translate-y-0">
        <CardContent className="p-0">
          <div className="flex flex-col h-full">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted ring-1 ring-border/50">
              <ImageWithFallback
                fill
                src={podcast.imageUrl}
                alt={podcast.name}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                fallbackSize={80}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </div>
            <div className="pt-4 px-0.5 flex flex-col flex-grow">
              {podcast.author ? (
                <p className="text-xs font-medium uppercase tracking-wider text-primary/80 mb-1.5 line-clamp-1">
                  {podcast.author}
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
