import { Skeleton } from '@/components/ui/skeleton';

interface EpisodeGridSkeletonProps {
  count?: number;
}

const bone = 'rounded-md bg-muted/40';

export function EpisodeGridSkeleton({ count = 8 }: EpisodeGridSkeletonProps) {
  return (
    <div className="catalog-grid" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card/80 shadow-sm"
        >
          <div className="relative aspect-square overflow-hidden bg-muted/40">
            <Skeleton className={`absolute inset-0 rounded-none ${bone}`} />
          </div>
          <div className="flex flex-grow flex-col p-4">
            <div className="mb-2 h-3">
              <Skeleton className={`h-3 w-24 ${bone}`} />
            </div>
            <div className="mb-2 flex min-h-[2.75rem] flex-col justify-start gap-2">
              <Skeleton className={`h-4 w-full ${bone}`} />
              <Skeleton className={`h-4 w-[78%] ${bone}`} />
            </div>
            <div className="flex min-h-[4.25rem] flex-col justify-start gap-2">
              <Skeleton className={`h-3.5 w-full ${bone}`} />
              <Skeleton className={`h-3.5 w-full ${bone}`} />
              <Skeleton className={`h-3.5 w-[70%] ${bone}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
