import { listPodcasts } from '@/server/services/catalog';
import { DEFAULT_SEARCH_SORT, sortPodcasts } from '@/utils/search';

import { SearchContent } from '@/app/search/content';

export const revalidate = 3600;

const FIRST_PAINT_RESULTS = 12;

export default function SearchPage() {
  const podcasts = sortPodcasts(listPodcasts(), DEFAULT_SEARCH_SORT);

  return (
    <SearchContent
      initialPodcasts={podcasts.slice(0, FIRST_PAINT_RESULTS)}
      totalCount={podcasts.length}
    />
  );
}
