import { Suspense } from 'react';

import { listPodcasts } from '@/server/services/catalog';

import { BuscarContent } from '@/app/buscar/content';

export const revalidate = 3600;

export default function BuscarPage() {
  const podcasts = listPodcasts();

  return (
    <Suspense fallback={null}>
      <BuscarContent podcasts={podcasts} />
    </Suspense>
  );
}
