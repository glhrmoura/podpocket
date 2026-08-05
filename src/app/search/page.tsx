import { Suspense } from 'react';

import { listPodcasts } from '@/server/services/catalog';

import { SearchContent } from '@/app/search/content';
import { SearchPageSkeleton } from '@/components/SearchPageSkeleton';

export const revalidate = 3600;

export default function SearchPage() {
  const podcasts = listPodcasts();

  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchContent podcasts={podcasts} />
    </Suspense>
  );
}
