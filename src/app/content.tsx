'use client';

import { useLayoutEffect, useMemo, useState } from 'react';

import { PODCASTS } from '@/constants/podcasts';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { PodcastCard } from '@/components/PodcastCard';

export function Content() {
  const { setMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');

  useLayoutEffect(() => {
    setMeta({
      title: 'Podcasts',
      icon: 'podcast',
      parent: null,
    });
  }, [setMeta]);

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
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Buscar podcasts..."
      />
      <main className="page-main">
        <div className="page-heading">
          <p className="text-sm font-medium text-primary mb-3">
            {filteredPodcasts.length} podcast
            {filteredPodcasts.length === 1 ? '' : 's'}
          </p>
          <h1 className="page-heading-title">Escolha um podcast</h1>
          <p className="page-heading-description">
            Explore feeds e continue ouvindo no PodPocket
          </p>
        </div>
        {filteredPodcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum podcast encontrado</h2>
            <p className="page-empty-description">
              Tente uma busca diferente.
            </p>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredPodcasts.map((podcast) => (
              <PodcastCard key={podcast.id} podcast={podcast} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
