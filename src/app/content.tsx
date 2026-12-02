'use client';

import { useEffect, useLayoutEffect, useState } from 'react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useMeta } from '@/contexts/PageMetaContext';
import type { CategorySection } from '@/utils/home';
import { whenPageIdle } from '@/utils/idle';

import { Header } from '@/components/Header';
import { FeaturedHero } from '@/components/FeaturedHero';
import { PodcastCarousel } from '@/components/PodcastCarousel';

let cachedSections: CategorySection[] | null = null;

interface ContentProps {
  featuredPodcasts: PodcastCatalogItem[];
  initialSections: CategorySection[];
  hasMoreSections: boolean;
}

export function Content({
  featuredPodcasts,
  initialSections,
  hasMoreSections,
}: ContentProps) {
  const { setMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');
  const [allSections, setAllSections] = useState(cachedSections);

  useEffect(() => {
    if (allSections || !hasMoreSections) return;

    let cancelled = false;
    void whenPageIdle()
      .then(() => fetch('/api/home/sections'))
      .then((response) => (response.ok ? response.json() : null))
      .then((sections: CategorySection[] | null) => {
        if (!sections) return;
        cachedSections = sections;
        if (!cancelled) setAllSections(sections);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [allSections, hasMoreSections]);

  const visibleSections = allSections ?? initialSections;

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

        {visibleSections.map((section) => (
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
