import { Suspense } from 'react';

import { listPodcasts } from '@/server/services/catalog';

import { SearchContent } from '@/app/search/content';

export const revalidate = 3600;

export default function SearchPage() {
  const podcasts = listPodcasts();

  return (
    <Suspense fallback={null}>
      <SearchContent podcasts={podcasts} />
    </Suspense>
  );
}
