import { Skeleton } from '@/components/ui/skeleton';

interface EpisodeGridSkeletonProps {
  count?: number;
}

export function EpisodeGridSkeleton({ count = 8 }: EpisodeGridSkeletonProps) {
  return (
    <div className="catalog-grid" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-border/40 bg-card/50"
        >
          <Skeleton className="aspect-square rounded-none bg-muted/50" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-3 w-20 rounded-md bg-muted/45" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[90%] rounded-md bg-muted/50" />
              <Skeleton className="h-4 w-[62%] rounded-md bg-muted/40" />
            </div>
            <div className="space-y-2 pt-1">
              <Skeleton className="h-3 w-full rounded-md bg-muted/35" />
              <Skeleton className="h-3 w-[85%] rounded-md bg-muted/30" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
