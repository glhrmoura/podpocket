'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';

import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { getCategoryLabel } from '@/utils/category';
import { whenPageIdle } from '@/utils/idle';
import {
  buildSearchHref,
  DEFAULT_SEARCH_SORT,
  parseSearchSort,
  orderSortedPodcasts,
  type SearchSort,
} from '@/utils/search';
import { normalizeText } from '@/utils/text';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

import { Header } from '@/components/Header';
import { PageHeading } from '@/components/PageHeading';
import { SearchFilters } from '@/components/SearchFilters';
import { PodcastCard } from '@/components/PodcastCard';

const ITEMS_PER_PAGE = 24;
const SEARCH_DEBOUNCE_MS = 300;
const PENDING_ATTRIBUTE = 'data-search-pending';
const PENDING_SCRIPT = `if(/[?&](q|category|sort)=/.test(location.search))document.documentElement.setAttribute('${PENDING_ATTRIBUTE}','')`;

interface SearchState {
  query: string;
  category: string;
  sort: SearchSort;
}

const DEFAULT_SEARCH_STATE: SearchState = {
  query: '',
  category: '',
  sort: DEFAULT_SEARCH_SORT,
};

let cachedCatalog: PodcastCatalogItem[] | null = null;
let catalogRequest: Promise<PodcastCatalogItem[] | null> | null = null;

function loadCatalog(): Promise<PodcastCatalogItem[] | null> {
  if (cachedCatalog) return Promise.resolve(cachedCatalog);

  if (!catalogRequest) {
    catalogRequest = fetch('/api/podcasts?order=name')
      .then((response) => (response.ok ? response.json() : null))
      .then((podcasts: PodcastCatalogItem[] | null) => {
        if (Array.isArray(podcasts)) cachedCatalog = podcasts;
        else catalogRequest = null;
        return cachedCatalog;
      })
      .catch(() => {
        catalogRequest = null;
        return null;
      });
  }

  return catalogRequest;
}

function isDefaultSearch(state: SearchState) {
  return !state.query && !state.category && state.sort === DEFAULT_SEARCH_SORT;
}

function filterPodcasts(
  podcasts: PodcastCatalogItem[],
  { query, category, sort }: SearchState
) {
  const normalizedQuery = normalizeText(query);

  const matched = podcasts.filter((podcast) => {
    if (category && podcast.category !== category) return false;
    if (!normalizedQuery) return true;

    return [
      podcast.name,
      podcast.author,
      podcast.description,
      getCategoryLabel(podcast.category) || podcast.category,
    ].some((value) => normalizeText(value).includes(normalizedQuery));
  });

  return orderSortedPodcasts(matched, sort);
}

function SearchParamsSync({
  onChange,
}: {
  onChange: (state: SearchState) => void;
}) {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = parseSearchSort(searchParams.get('sort'));

  useLayoutEffect(() => {
    onChange({ query, category, sort });
  }, [query, category, sort, onChange]);

  return null;
}

interface SearchContentProps {
  initialPodcasts: PodcastCatalogItem[];
  totalCount: number;
}

export function SearchContent({
  initialPodcasts,
  totalCount,
}: SearchContentProps) {
  const router = useRouter();
  const [urlState, setUrlState] = useState<SearchState | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const typedRef = useRef(false);

  const handleSearchQueryChange = useCallback((query: string) => {
    typedRef.current = true;
    setSearchQuery(query);
  }, []);
  const debouncedSearchQuery = useDebouncedValue(
    searchQuery,
    SEARCH_DEBOUNCE_MS
  );
  const [catalog, setCatalog] = useState(cachedCatalog);
  const [page, setPage] = useState(1);

  const params = urlState ?? DEFAULT_SEARCH_STATE;
  const { category, sort } = params;
  const categoryLabel = getCategoryLabel(category) || category;
  const activeSearch = useMemo(
    () => ({ query: debouncedSearchQuery.trim(), category, sort }),
    [debouncedSearchQuery, category, sort]
  );
  const needsCatalog = !isDefaultSearch(activeSearch) || page > 1;

  const handleUrlState = useCallback((next: SearchState) => {
    setUrlState((current) =>
      current &&
      current.query === next.query &&
      current.category === next.category &&
      current.sort === next.sort
        ? current
        : next
    );
  }, []);

  useEffect(() => {
    if (urlState) setSearchQuery(urlState.query);
  }, [urlState]);

  useEffect(() => {
    if (catalog) return;

    let cancelled = false;
    const ready = needsCatalog ? Promise.resolve() : whenPageIdle();

    void ready
      .then(loadCatalog)
      .then((podcasts) => {
        if (!cancelled && podcasts) setCatalog(podcasts);
      });

    return () => {
      cancelled = true;
    };
  }, [catalog, needsCatalog]);

  useEffect(() => {
    if (!urlState || !typedRef.current) return;

    const trimmed = debouncedSearchQuery.trim();
    if (trimmed === urlState.query) return;

    router.replace(buildSearchHref({ query: trimmed, category, sort }));
  }, [debouncedSearchQuery, urlState, router, category, sort]);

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
    if (catalog) return filterPodcasts(catalog, activeSearch);
    if (isDefaultSearch(activeSearch)) return initialPodcasts;
    return null;
  }, [catalog, activeSearch, initialPodcasts]);

  const resultCount = catalog
    ? filteredPodcasts?.length ?? 0
    : isDefaultSearch(activeSearch)
      ? totalCount
      : null;

  const visiblePodcasts = useMemo(
    () => filteredPodcasts?.slice(0, page * ITEMS_PER_PAGE) ?? [],
    [filteredPodcasts, page]
  );

  const hasMore =
    filteredPodcasts !== null &&
    (catalog
      ? visiblePodcasts.length < filteredPodcasts.length
      : totalCount > visiblePodcasts.length);

  const loadMoreRef = useInfiniteScroll({
    enabled: hasMore,
    onLoadMore: () => setPage((prev) => prev + 1),
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery, category, sort]);

  const pending = filteredPodcasts === null;

  useEffect(() => {
    if (urlState && !pending) {
      document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
    }
  }, [urlState, pending]);

  return (
    <div className="page-shell">
      <script dangerouslySetInnerHTML={{ __html: PENDING_SCRIPT }} />
      <Suspense fallback={null}>
        <SearchParamsSync onChange={handleUrlState} />
      </Suspense>
      <Header
        searchQuery={searchQuery}
        setSearchQuery={handleSearchQueryChange}
        searchPlaceholder="Buscar podcasts..."
        searchAutoFocus={!category}
      />
      <main className="page-main-sub search-main">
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
            <p className="h-5 text-sm font-medium leading-5 text-primary">
              {resultCount === null
                ? ' '
                : `${resultCount} resultado${resultCount === 1 ? '' : 's'}`}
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

        {pending ? (
          <div className="min-h-[50vh]" aria-busy="true" />
        ) : visiblePodcasts.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum podcast encontrado</h2>
            <p className="page-empty-description">
              Tente outro termo de busca ou categoria.
            </p>
          </div>
        ) : (
          <>
            <Suspense fallback={null}>
              <div className="catalog-grid">
                {visiblePodcasts.map((podcast, index) => (
                  <PodcastCard
                    key={podcast.id}
                    podcast={podcast}
                    priority={index < 2}
                    headingLevel="h2"
                  />
                ))}
              </div>
            </Suspense>
            {hasMore ? (
              <div ref={loadMoreRef} className="h-1 w-full" aria-hidden />
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
