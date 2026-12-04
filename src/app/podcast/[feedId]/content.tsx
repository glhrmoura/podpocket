'use client';

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { Episode } from '@/types/episode';
import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { normalizeText } from '@/utils/text';
import { useSetMeta } from '@/contexts/page-meta-context';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { whenPageSettled } from '@/utils/idle';

import { Header } from '@/components/Header';
import { EpisodeModal } from '@/components/EpisodeModal';
import { LibraryButton } from '@/components/LibraryButton';
import { VirtualEpisodeGrid } from '@/components/VirtualEpisodeGrid';

const PODCAST_PARENT = { label: 'Podcasts', href: '/' } as const;
const SEARCH_DEBOUNCE_MS = 300;

const cachedEpisodes = new Map<string, Episode[]>();
const episodeRequests = new Map<string, Promise<Episode[] | null>>();

function loadAllEpisodes(podcastId: string): Promise<Episode[] | null> {
  const cached = cachedEpisodes.get(podcastId);
  if (cached) return Promise.resolve(cached);

  let request = episodeRequests.get(podcastId);
  if (!request) {
    request = fetch(
      `/api/podcasts/${encodeURIComponent(podcastId)}/episodes?compact=1`
    )
      .then((response) => (response.ok ? response.json() : null))
      .then((episodes: Episode[] | null) => {
        if (Array.isArray(episodes)) cachedEpisodes.set(podcastId, episodes);
        episodeRequests.delete(podcastId);
        return cachedEpisodes.get(podcastId) ?? null;
      })
      .catch(() => {
        episodeRequests.delete(podcastId);
        return null;
      });
    episodeRequests.set(podcastId, request);
  }

  return request;
}

interface PodcastSearchContextValue {
  searchQuery: string;
}

const PodcastSearchContext = createContext<PodcastSearchContextValue>({
  searchQuery: '',
});

function usePodcastSearch() {
  return useContext(PodcastSearchContext);
}

interface PodcastContentProps {
  podcast: PodcastCatalogItem;
  children: ReactNode;
}

export function PodcastContent({
  podcast,
  children,
}: PodcastContentProps) {
  const setMeta = useSetMeta();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(
    searchQuery,
    SEARCH_DEBOUNCE_MS
  );

  useLayoutEffect(() => {
    setMeta({
      title: podcast.name,
      icon: 'podcast',
      parent: PODCAST_PARENT,
    });
  }, [podcast.name, setMeta]);

  const searchValue = useMemo(
    () => ({ searchQuery: debouncedSearchQuery }),
    [debouncedSearchQuery]
  );

  return (
    <PodcastSearchContext.Provider value={searchValue}>
      <div className="page-shell max-md:h-dvh max-md:max-h-dvh max-md:overflow-hidden">
        <Header
          title={podcast.name}
          icon="podcast"
          parent={PODCAST_PARENT}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
        {children}
      </div>
    </PodcastSearchContext.Provider>
  );
}

interface PodcastEpisodesProps {
  podcast: PodcastCatalogItem;
  initialEpisodes: Episode[];
  totalCount: number;
}

export function PodcastEpisodes({
  podcast,
  initialEpisodes,
  totalCount,
}: PodcastEpisodesProps) {
  const { searchQuery } = usePodcastSearch();
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [allEpisodes, setAllEpisodes] = useState(
    () => cachedEpisodes.get(podcast.id) ?? null
  );
  const hasMoreEpisodes = totalCount > initialEpisodes.length;

  const needsAllEpisodes = Boolean(searchQuery);

  useEffect(() => {
    if (allEpisodes || !hasMoreEpisodes) return;

    let cancelled = false;
    const ready = needsAllEpisodes ? Promise.resolve() : whenPageSettled();

    void ready
      .then(() => loadAllEpisodes(podcast.id))
      .then((episodes) => {
        if (episodes && !cancelled) setAllEpisodes(episodes);
      });

    return () => {
      cancelled = true;
    };
  }, [allEpisodes, hasMoreEpisodes, needsAllEpisodes, podcast.id]);

  const podcastFeed = allEpisodes ?? initialEpisodes;

  const episodes = useMemo(
    () =>
      podcastFeed.map((episode) => ({
        ...episode,
        podcastName: podcast.name,
        podcastId: podcast.id,
        imageUrl: episode.imageUrl || podcast.imageUrl,
      })),
    [podcastFeed, podcast.id, podcast.name, podcast.imageUrl]
  );

  const filteredEpisodes = useMemo(() => {
    if (!searchQuery) return episodes;

    const normalizedQuery = normalizeText(searchQuery);
    return episodes.filter((episode: Episode) =>
      normalizeText(episode.title).includes(normalizedQuery)
    );
  }, [episodes, searchQuery]);

  return (
    <>
      <main className="page-main max-md:min-h-0 max-md:flex-1 max-md:overflow-hidden max-md:pt-[var(--app-header-height)]">
        {filteredEpisodes.length === 0 ? (
          <>
            <PodcastEpisodesHeading
              podcast={podcast}
              count={searchQuery ? filteredEpisodes.length : totalCount}
            />
            <div className="page-empty">
              <h2 className="page-empty-title">Nenhum episódio encontrado</h2>
              <p className="page-empty-description">
                Tente uma busca diferente.
              </p>
            </div>
          </>
        ) : (
          <VirtualEpisodeGrid
            episodes={filteredEpisodes}
            onSelect={setSelectedEpisode}
            header={
              <PodcastEpisodesHeading
                podcast={podcast}
                count={searchQuery ? filteredEpisodes.length : totalCount}
              />
            }
          />
        )}
      </main>
      {selectedEpisode ? (
        <EpisodeModal
          episode={selectedEpisode}
          isOpen={!!selectedEpisode}
          onClose={() => setSelectedEpisode(null)}
        />
      ) : null}
    </>
  );
}

function PodcastEpisodesHeading({
  podcast,
  count = 0,
}: {
  podcast: PodcastCatalogItem;
  count?: number;
}) {
  const countLabel = `${count} episódio${count === 1 ? '' : 's'}`;

  return (
    <div className="page-heading mb-4 max-w-none max-md:pt-3 sm:mb-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="mb-3 h-5 text-sm font-medium leading-5 text-primary">
            <span className="block leading-5">{countLabel}</span>
          </div>
          <p className="page-heading-description">
            Ouça os episódios mais recentes de {podcast.name}
          </p>
        </div>
        <LibraryButton podcast={podcast} className="mt-0.5 shrink-0" />
      </div>
    </div>
  );
}
