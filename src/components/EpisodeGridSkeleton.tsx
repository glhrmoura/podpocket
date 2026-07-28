interface EpisodeGridSkeletonProps {
  count?: number;
}

const bone = 'animate-pulse rounded-md bg-foreground/15';

export function EpisodeGridSkeleton({ count = 8 }: EpisodeGridSkeletonProps) {
  return (
    <div className="catalog-grid" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card/80 shadow-sm"
        >
          <div className={`relative aspect-square overflow-hidden ${bone}`} />
          <div className="flex flex-grow flex-col p-4">
            <div className="mb-2 h-3">
              <div className={`h-3 w-24 ${bone}`} />
            </div>
            <div className="mb-2 flex min-h-[2.75rem] flex-col justify-start gap-2">
              <div className={`h-4 w-full ${bone}`} />
              <div className={`h-4 w-[78%] ${bone}`} />
            </div>
            <div className="hidden flex-col justify-start gap-2 sm:flex sm:min-h-[2.75rem] md:min-h-[4.25rem]">
              <div className={`h-3.5 w-full ${bone}`} />
              <div className={`h-3.5 w-[85%] ${bone}`} />
              <div className={`hidden h-3.5 w-[70%] md:block ${bone}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
