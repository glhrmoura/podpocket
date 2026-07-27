'use client';

import { useEffect } from 'react';

import { PODCASTS } from '@/constants/podcasts';
import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { PodcastCard } from '@/components/PodcastCard';

export function Content() {
  const { resetMeta } = useMeta();

  useEffect(() => {
    resetMeta();
  }, [resetMeta]);

  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main className="page-main-sub">
        <div className="page-heading">
          <h1 className="page-heading-title">Escolha um podcast</h1>
          <p className="page-heading-description">
            Selecione o feed que deseja ouvir no PodPocket
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {PODCASTS.map((podcast) => (
            <PodcastCard key={podcast.id} podcast={podcast} />
          ))}
        </div>
      </main>
    </div>
  );
}
