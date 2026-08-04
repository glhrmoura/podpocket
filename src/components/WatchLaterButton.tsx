'use client';

import { Clock } from 'lucide-react';

import { Episode } from '@/types/episode';
import { useIsWatchLater } from '@/hooks/use-watch-later';
import { toggleWatchLater } from '@/utils/watchLater';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';

interface WatchLaterButtonProps {
  episode: Episode;
  className?: string;
}

export function WatchLaterButton({ episode, className }: WatchLaterButtonProps) {
  const saved = useIsWatchLater(episode.id);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={
        saved
          ? 'Remover de assistir mais tarde'
          : 'Adicionar a assistir mais tarde'
      }
      aria-pressed={saved}
      className={cn(
        'h-9 w-9 rounded-xl border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground',
        saved &&
          'border-primary/40 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
        className
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleWatchLater(episode);
      }}
    >
      <Clock className="h-4 w-4" />
    </Button>
  );
}
