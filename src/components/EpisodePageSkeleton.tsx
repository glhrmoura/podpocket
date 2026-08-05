import { Skeleton } from '@/components/ui/skeleton';

export function EpisodePageSkeleton() {
  return (
    <main className="page-main max-md:min-h-0 max-md:flex-1 max-md:overflow-hidden max-md:pt-[var(--app-header-height)]">
      <div className="page-heading mb-4 max-w-none max-md:pt-3 sm:mb-6" aria-hidden>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl flex-1 space-y-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
          <Skeleton className="mt-0.5 h-9 w-9 shrink-0 rounded-xl" />
        </div>
      </div>
      <div className="catalog-grid" aria-hidden>
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-border bg-card"
          >
            <Skeleton className="aspect-square rounded-none" />
            <div className="space-y-2 p-3 sm:p-4">
              <div className="flex justify-between gap-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-10" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
