'use client';

import { useLayoutEffect, useState } from 'react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useMeta } from '@/contexts/PageMetaContext';
import type { CategorySection } from '@/utils/home';

import { Header } from '@/components/Header';
import { FeaturedHero } from '@/components/FeaturedHero';
import { PodcastCarousel } from '@/components/PodcastCarousel';

interface ContentProps {
  featuredPodcasts: PodcastCatalogItem[];
  categorySections: CategorySection[];
}

export function Content({ featuredPodcasts, categorySections }: ContentProps) {
  const { setMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');

  useLayoutEffect(() => {
    setMeta({
      title: 'Podcasts',
      icon: 'podcast',
      parent: null,
    });
  }, [setMeta]);

  return (
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchNavigateTo="/search"
        searchPlaceholder="Buscar podcasts..."
      />
      <main className="page-main">
        {featuredPodcasts.length > 0 ? (
          <FeaturedHero podcasts={featuredPodcasts} />
        ) : null}

        {categorySections.map((section) => (
          <PodcastCarousel
            key={section.category}
            title={section.label}
            category={section.category}
            podcasts={section.podcasts}
          />
        ))}
      </main>
    </div>
  );
}
