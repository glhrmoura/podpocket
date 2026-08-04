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
import { normalizeText, stripHtml } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

import { Header } from '@/components/Header';
import { EpisodeCard } from '@/components/EpisodeCard';
import { EpisodeModal } from '@/components/EpisodeModal';
import { LibraryButton } from '@/components/LibraryButton';

const ITEMS_PER_PAGE = 10;

const PODCAST_PARENT = { label: 'Podcasts', href: '/' } as const;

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
  const { setMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');

  useLayoutEffect(() => {
    setMeta({
      title: podcast.name,
      icon: 'podcast',
      parent: PODCAST_PARENT,
    });
  }, [podcast.name, setMeta]);

  const searchValue = useMemo(() => ({ searchQuery }), [searchQuery]);

  return (
    <PodcastSearchContext.Provider value={searchValue}>
      <div className="page-shell">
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
  podcastFeed: Episode[];
}

export function PodcastEpisodes({
  podcast,
  podcastFeed,
}: PodcastEpisodesProps) {
  const { searchQuery } = usePodcastSearch();
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [page, setPage] = useState(1);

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
    return episodes.filter((episode: Episode) => {
      const normalizedTitle = normalizeText(episode.title);
      const normalizedDescription = normalizeText(
        stripHtml(episode.description)
      );

      return (
        normalizedTitle.includes(normalizedQuery) ||
        normalizedDescription.includes(normalizedQuery)
      );
    });
  }, [episodes, searchQuery]);

  const visibleEpisodes = useMemo(() => {
    const end = page * ITEMS_PER_PAGE;
    return filteredEpisodes.slice(0, end);
  }, [filteredEpisodes, page]);

  const hasMore = visibleEpisodes.length < filteredEpisodes.length;

  const loadMoreRef = useInfiniteScroll({
    enabled: hasMore,
    onLoadMore: () => setPage((prev) => prev + 1),
  });

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  return (
    <>
      <main className="page-main">
        <PodcastEpisodesHeading
          podcast={podcast}
          count={filteredEpisodes.length}
        />
        {filteredEpisodes.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nenhum episódio encontrado</h2>
            <p className="page-empty-description">
              Tente uma busca diferente.
            </p>
          </div>
        ) : (
          <>
            <div className="catalog-grid">
              {visibleEpisodes.map((episode, index) => (
                <EpisodeCard
                  key={episode.id}
                  episode={episode}
                  index={index + 1}
                  onClick={() => setSelectedEpisode(episode)}
                />
              ))}
            </div>
            {hasMore ? (
              <div ref={loadMoreRef} className="h-1 w-full" aria-hidden />
            ) : null}
          </>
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
    <div className="page-heading max-w-none">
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
