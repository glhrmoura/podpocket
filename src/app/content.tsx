'use client';

import { useEffect, useMemo, useState } from 'react';

import { PODCASTS } from '@/constants/podcasts';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { PodcastCard } from '@/components/PodcastCard';

export function Content() {
  const { resetMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    resetMeta();
  }, [resetMeta]);

  const filteredPodcasts = useMemo(() => {
    if (!searchQuery) return PODCASTS;

    const normalizedQuery = normalizeText(searchQuery);

    return PODCASTS.filter((podcast) => {
      const normalizedName = normalizeText(podcast.name);
      const normalizedAuthor = normalizeText(podcast.author);
      const normalizedDescription = normalizeText(podcast.description);

      return (
        normalizedName.includes(normalizedQuery) ||
        normalizedAuthor.includes(normalizedQuery) ||
        normalizedDescription.includes(normalizedQuery)
      );
    });
  }, [searchQuery]);

  return (
    <div className="min-h-dvh bg-background">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Buscar podcasts..."
      />
      <main className="page-main">
        <div className="page-heading">
          <h1 className="page-heading-title">Escolha um podcast</h1>
          <p className="page-heading-description">
            Selecione o feed que deseja ouvir no PodPocket
          </p>
        </div>
        {filteredPodcasts.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-xl font-bold">Nenhum podcast encontrado</h2>
            <p className="text-muted-foreground mt-2">
              Tente uma busca diferente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredPodcasts.map((podcast) => (
              <PodcastCard key={podcast.id} podcast={podcast} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
