'use client';

import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import {
  buildSearchHref,
  parseSearchSort,
  sortPodcasts,
  type SearchSort,
} from '@/utils/search';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

import { Header } from '@/components/Header';
import { PageHeading } from '@/components/PageHeading';
import { SearchFilters } from '@/components/SearchFilters';
import { PodcastCard } from '@/components/PodcastCard';

const ITEMS_PER_PAGE = 24;
const SEARCH_DEBOUNCE_MS = 300;

interface SearchContentProps {
  podcasts: PodcastCatalogItem[];
}

export function SearchContent({ podcasts }: SearchContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setMeta } = useMeta();
  const initialQuery = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = parseSearchSort(searchParams.get('sort'));
  const categoryLabel = getCategoryLabel(category) || category;
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const debouncedSearchQuery = useDebouncedValue(
    searchQuery,
    SEARCH_DEBOUNCE_MS
  );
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
    const trimmed = debouncedSearchQuery.trim();
    const current = searchParams.get('q') || '';

    if (trimmed === current) return;

    router.replace(
      buildSearchHref({
        query: trimmed,
        category,
        sort,
      })
    );
  }, [debouncedSearchQuery, searchParams, router, category, sort]);

  const updateFilters = (next: {
    category?: string;
    sort?: SearchSort;
  }) => {
    router.replace(
      buildSearchHref({
        query: debouncedSearchQuery,
        category: next.category !== undefined ? next.category : category,
        sort: next.sort !== undefined ? next.sort : sort,
      })
    );
  };

  const filteredPodcasts = useMemo(() => {
    const normalizedQuery = normalizeText(debouncedSearchQuery);
    const hasQuery = Boolean(normalizedQuery);
    const hasCategory = Boolean(category);

    const matched = podcasts.filter((podcast) => {
      if (hasCategory && podcast.category !== category) {
        return false;
      }

      if (!hasQuery) return true;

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

    return sortPodcasts(matched, sort);
  }, [podcasts, debouncedSearchQuery, category, sort]);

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
  }, [debouncedSearchQuery, category, sort]);

  return (
    <div className="page-shell">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Buscar podcasts..."
        searchAutoFocus={!category}
      />
      <main className="page-main-sub">
        <div className="mb-6 flex flex-col gap-8 lg:mb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <PageHeading
            className="mb-0"
            title={category ? categoryLabel : 'Buscar podcasts'}
            description={
              category
                ? 'Podcasts desta categoria no catálogo'
                : 'Encontre feeds por nome, autor, descrição ou categoria'
            }
          />

          <div className="flex w-full flex-col gap-3 sm:items-end lg:w-auto">
            <p className="text-sm font-medium text-primary">
              {`${filteredPodcasts.length} resultado${filteredPodcasts.length === 1 ? '' : 's'}`}
            </p>
            <SearchFilters
              category={category}
              sort={sort}
              onCategoryChange={(nextCategory) =>
                updateFilters({ category: nextCategory })
              }
              onSortChange={(nextSort) => updateFilters({ sort: nextSort })}
            />
          </div>
        </div>

        {filteredPodcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum podcast encontrado</h2>
            <p className="page-empty-description">
              Tente outro termo de busca ou categoria.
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
