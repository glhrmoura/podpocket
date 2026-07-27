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
            <div className="relative aspect-square overflow-hidden rounded-t-lg">
              <ImageWithFallback
                fill
                src={podcast.imageUrl}
                alt={podcast.name}
                className="object-cover"
                fallbackSize={80}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                quality={90}
              />
            </div>
            <div className="p-4 flex flex-col flex-grow">
              <p className="text-sm text-muted-foreground mb-1">{podcast.author}</p>
              <h3 className="text-xl font-bold mb-2">{podcast.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {podcast.description}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
