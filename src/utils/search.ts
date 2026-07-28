import { PodcastCatalogItem } from '@/types/podcast-catalog';

export const SEARCH_SORT_OPTIONS = [
  { value: 'name-asc', label: 'Nome A–Z' },
  { value: 'name-desc', label: 'Nome Z–A' },
] as const;

export type SearchSort = (typeof SEARCH_SORT_OPTIONS)[number]['value'];

export const DEFAULT_SEARCH_SORT: SearchSort = 'name-asc';

export function parseSearchSort(value: string | null): SearchSort {
  if (value === 'name-desc') return 'name-desc';
  return DEFAULT_SEARCH_SORT;
}

export function getSearchSortLabel(sort: SearchSort): string {
  return (
    SEARCH_SORT_OPTIONS.find((option) => option.value === sort)?.label ||
    SEARCH_SORT_OPTIONS[0].label
  );
}

export function buildBuscarHref(options: {
  query?: string;
  category?: string;
  sort?: SearchSort;
}) {
  const params = new URLSearchParams();
  const trimmed = options.query?.trim() || '';
  const category = options.category || '';
  const sort = options.sort || DEFAULT_SEARCH_SORT;

  if (trimmed) params.set('q', trimmed);
  if (category) params.set('category', category);
  if (sort !== DEFAULT_SEARCH_SORT) params.set('sort', sort);

  const search = params.toString();
  return search ? `/buscar?${search}` : '/buscar';
}

export function sortPodcasts(
  podcasts: PodcastCatalogItem[],
  sort: SearchSort
): PodcastCatalogItem[] {
  const sorted = [...podcasts];

  sorted.sort((a, b) => {
    const comparison = a.name.localeCompare(b.name, 'pt-BR', {
      sensitivity: 'base',
    });
    return sort === 'name-desc' ? -comparison : comparison;
  });

  return sorted;
}
