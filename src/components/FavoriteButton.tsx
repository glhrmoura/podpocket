'use client';

import { Heart } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useIsPodcastFavorite } from '@/hooks/use-podcast-favorites';
import { togglePodcastFavorite } from '@/utils/podcastFavorites';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';

interface FavoriteButtonProps {
  podcast: PodcastCatalogItem;
  className?: string;
  size?: 'default' | 'sm' | 'icon';
}

export function FavoriteButton({
  podcast,
  className,
  size = 'icon',
}: FavoriteButtonProps) {
  const favorited = useIsPodcastFavorite(podcast.id);

  return (
    <Button
      type="button"
      variant="ghost"
      size={size}
      aria-label={favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      aria-pressed={favorited}
      className={cn(
        'h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground',
        favorited && 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
        className
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        togglePodcastFavorite(podcast);
      }}
    >
      <Heart
        className={cn('h-4 w-4', favorited && 'fill-current')}
      />
    </Button>
  );
}
