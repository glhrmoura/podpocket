'use client';

import { useState } from 'react';

import { Header } from '@/components/Header';
import { Skeleton } from '@/components/ui/skeleton';

export function SearchPageSkeleton() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Buscar podcasts..."
      />
      <main className="page-main-sub">
        <div className="mb-6 flex flex-col gap-8 lg:mb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="space-y-2" aria-hidden>
            <Skeleton className="h-8 w-48 md:h-9" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <Skeleton className="h-10 w-full max-w-xs rounded-xl" />
        </div>
        <div className="catalog-grid" aria-hidden>
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl border border-border bg-card"
            >
              <Skeleton className="aspect-square rounded-none" />
              <div className="space-y-2 p-3 sm:p-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
