'use client';

import { useLayoutEffect, useMemo } from 'react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useMeta } from '@/contexts/PageMetaContext';
import { usePodcastFavorites } from '@/hooks/use-podcast-favorites';

import { Header } from '@/components/Header';
import { PodcastCard } from '@/components/PodcastCard';

export function FavoritesContent() {
  const favorites = usePodcastFavorites();
  const { setMeta } = useMeta();

  useLayoutEffect(() => {
    setMeta({
      title: 'Favoritos',
      icon: 'favorites',
      parent: null,
    });
  }, [setMeta]);

  const podcasts = useMemo<PodcastCatalogItem[]>(
    () =>
      favorites.map((entry) => ({
        id: entry.id,
        name: entry.name,
        author: entry.author,
        description: entry.description,
        imageUrl: entry.imageUrl,
        category: entry.category,
      })),
    [favorites]
  );

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main-sub">
        <div className="page-heading">
          <p className="page-heading-description">
            Podcasts que você salvou para ouvir depois
          </p>
        </div>
        {podcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum favorito ainda</h2>
            <p className="page-empty-description">
              Toque no coração em um podcast para adicioná-lo aos favoritos.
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
