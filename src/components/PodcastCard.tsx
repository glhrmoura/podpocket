'use client';

import Link from 'next/link';

import { PodcastCatalogItem } from '@/constants/podcasts';

import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image';

interface PodcastCardProps {
  podcast: PodcastCatalogItem;
}

export function PodcastCard({ podcast }: PodcastCardProps) {
  return (
    <Link href={`/podcast/${podcast.id}`} className="block h-full">
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="p-0">
          <div className="flex flex-col h-full">
            <div className="relative aspect-square overflow-hidden rounded-t-lg bg-muted">
              <ImageWithFallback
                fill
                src={podcast.imageUrl}
                alt={podcast.name}
                className="object-cover"
                fallbackSize={80}
              />
            </div>
            <div className="p-4 flex flex-col flex-grow">
              {podcast.author ? (
                <p className="text-sm text-muted-foreground mb-1 line-clamp-1">
                  {podcast.author}
                </p>
              ) : null}
              <h3 className="text-xl font-bold mb-2 line-clamp-2">{podcast.name}</h3>
              {podcast.description ? (
                <p className="text-sm text-muted-foreground line-clamp-3">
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
