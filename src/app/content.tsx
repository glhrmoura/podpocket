'use client';

import { useLayoutEffect, useMemo, useState } from 'react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useMeta } from '@/contexts/PageMetaContext';
import {
  getFeaturedPodcasts,
  groupPodcastsByCategory,
} from '@/utils/home';

import { Header } from '@/components/Header';
import { PodcastCarousel } from '@/components/PodcastCarousel';

interface ContentProps {
  podcasts: PodcastCatalogItem[];
}

export function Content({ podcasts }: ContentProps) {
  const { setMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');

  useLayoutEffect(() => {
    setMeta({
      title: 'Podcasts',
      icon: 'podcast',
      parent: null,
    });
  }, [setMeta]);

  const featuredPodcasts = useMemo(
    () => getFeaturedPodcasts(podcasts),
    [podcasts]
  );

  const categorySections = useMemo(
    () => groupPodcastsByCategory(podcasts),
    [podcasts]
  );

  return (
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchNavigateTo="/buscar"
        searchPlaceholder="Buscar podcasts..."
      />
      <main className="page-main">
        <div className="page-heading">
          <h1 className="page-heading-title">Escolha um podcast</h1>
          <p className="page-heading-description">
            Destaques, categorias e milhares de feeds para continuar ouvindo
          </p>
        </div>

        {featuredPodcasts.length > 0 ? (
          <PodcastCarousel
            title="Em destaque"
            podcasts={featuredPodcasts}
            variant="featured"
          />
        ) : null}

        {categorySections.map((section) => (
          <PodcastCarousel
            key={section.category}
            title={section.label}
            podcasts={section.podcasts}
          />
        ))}
      </main>
    </div>
  );
}
