'use client';

import { useEffect, useLayoutEffect, useState } from 'react';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { useMeta } from '@/contexts/page-meta-context';
import type { CategorySection } from '@/utils/home';
import { whenPageIdle } from '@/utils/idle';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

import { Header } from '@/components/Header';
import { FeaturedHero } from '@/components/FeaturedHero';
import { PodcastCarousel } from '@/components/PodcastCarousel';

const SECTIONS_PER_PAGE = 3;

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

  const [sectionCount, setSectionCount] = useState(initialSections.length);
  const sections = allSections ?? initialSections;
  const visibleSections = sections.slice(0, sectionCount);
  const loadMoreRef = useInfiniteScroll({
    enabled: sectionCount < sections.length,
    onLoadMore: () =>
      setSectionCount((current) => current + SECTIONS_PER_PAGE),
    rootMargin: '400px 0px',
  });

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
        {sectionCount < sections.length ? (
          <div ref={loadMoreRef} className="h-1 w-full" aria-hidden />
        ) : null}
      </main>
    </div>
  );
}
