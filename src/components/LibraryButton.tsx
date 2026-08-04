'use client';

import { Library } from 'lucide-react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useIsInPodcastLibrary } from '@/hooks/use-podcast-library';
import { togglePodcastLibrary } from '@/utils/podcastLibrary';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';

interface LibraryButtonProps {
  podcast: PodcastCatalogItem;
  className?: string;
  size?: 'default' | 'sm' | 'icon';
}

export function LibraryButton({
  podcast,
  className,
  size = 'icon',
}: LibraryButtonProps) {
  const saved = useIsInPodcastLibrary(podcast.id);

  return (
    <Button
      type="button"
      variant="ghost"
      size={size}
      aria-label={saved ? 'Remover da biblioteca' : 'Salvar na biblioteca'}
      aria-pressed={saved}
      className={cn(
        'h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground',
        saved && 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
        className
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        togglePodcastLibrary(podcast);
      }}
    >
      <Library className="h-4 w-4" />
    </Button>
  );
}
