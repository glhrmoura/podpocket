'use client';

import { useLayoutEffect, useMemo } from 'react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useMeta } from '@/contexts/PageMetaContext';
import { usePodcastLibrary } from '@/hooks/use-podcast-library';

import { Header } from '@/components/Header';
import { PageHeading } from '@/components/PageHeading';
import { PodcastCard } from '@/components/PodcastCard';

export function LibraryContent() {
  const library = usePodcastLibrary();
  const { setMeta } = useMeta();

  useLayoutEffect(() => {
    setMeta({
      title: 'Biblioteca',
      icon: 'library',
      parent: null,
    });
  }, [setMeta]);

  const podcasts = useMemo<PodcastCatalogItem[]>(
    () =>
      library.map((entry) => ({
        id: entry.id,
        name: entry.name,
        author: entry.author,
        description: entry.description,
        imageUrl: entry.imageUrl,
        category: entry.category,
      })),
    [library]
  );

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main-sub">
        <PageHeading
          title="Biblioteca"
          description="Podcasts que você salvou na sua biblioteca"
        />
        {podcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum podcast na biblioteca</h2>
            <p className="page-empty-description">
              Toque no ícone de biblioteca em um podcast para salvá-lo aqui.
            </p>
          </div>
        ) : (
          <div className="catalog-grid">
            {podcasts.map((podcast, index) => (
              <PodcastCard
                key={podcast.id}
                podcast={podcast}
                priority={index < 2}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
