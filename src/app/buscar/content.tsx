'use client';

import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

import { Header } from '@/components/Header';
import { PodcastCard } from '@/components/PodcastCard';

const ITEMS_PER_PAGE = 24;

interface BuscarContentProps {
  podcasts: PodcastCatalogItem[];
}

export function BuscarContent({ podcasts }: BuscarContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setMeta } = useMeta();
  const initialQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);

  useLayoutEffect(() => {
    setMeta({
      title: 'Buscar',
      icon: 'podcast',
      parent: { label: 'Podcasts', href: '/' },
    });
  }, [setMeta]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    const current = searchParams.get('q') || '';

    if (trimmed === current) return;

    const timeout = window.setTimeout(() => {
      const href = trimmed
        ? `/buscar?q=${encodeURIComponent(trimmed)}`
        : '/buscar';
      router.replace(href);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [searchQuery, searchParams, router]);

  const filteredPodcasts = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);

    if (!normalizedQuery) return [];

    return podcasts.filter((podcast) => {
      const normalizedName = normalizeText(podcast.name);
      const normalizedAuthor = normalizeText(podcast.author);
      const normalizedDescription = normalizeText(podcast.description);
      const normalizedCategory = normalizeText(
        getCategoryLabel(podcast.category) || podcast.category
      );

      return (
        normalizedName.includes(normalizedQuery) ||
        normalizedAuthor.includes(normalizedQuery) ||
        normalizedDescription.includes(normalizedQuery) ||
        normalizedCategory.includes(normalizedQuery)
      );
    });
  }, [podcasts, searchQuery]);

  const visiblePodcasts = useMemo(() => {
    return filteredPodcasts.slice(0, page * ITEMS_PER_PAGE);
  }, [filteredPodcasts, page]);

  const hasMore = visiblePodcasts.length < filteredPodcasts.length;

  const loadMoreRef = useInfiniteScroll({
    enabled: hasMore,
    onLoadMore: () => setPage((prev) => prev + 1),
  });

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  const hasQuery = Boolean(searchQuery.trim());

  return (
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Buscar podcasts..."
        searchAutoFocus
      />
      <main className="page-main-sub">
        <div className="page-heading">
          <p className="mb-3 text-sm font-medium text-primary">
            {hasQuery
              ? `${filteredPodcasts.length} resultado${filteredPodcasts.length === 1 ? '' : 's'}`
              : 'Digite para buscar'}
          </p>
          <h1 className="page-heading-title">Buscar podcasts</h1>
          <p className="page-heading-description">
            Encontre feeds por nome, autor, descrição ou categoria
          </p>
        </div>

        {!hasQuery ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Comece a buscar</h2>
            <p className="page-empty-description">
              Use o campo acima para encontrar podcasts no catálogo.
            </p>
          </div>
        ) : filteredPodcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum podcast encontrado</h2>
            <p className="page-empty-description">
              Tente outro termo de busca.
            </p>
          </div>
        ) : (
          <>
            <div className="catalog-grid">
              {visiblePodcasts.map((podcast, index) => (
                <PodcastCard
                  key={podcast.id}
                  podcast={podcast}
                  priority={index < 2}
                />
              ))}
            </div>
            {hasMore ? (
              <div ref={loadMoreRef} className="h-1 w-full" aria-hidden />
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
