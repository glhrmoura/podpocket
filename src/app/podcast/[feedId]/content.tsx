'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Loader2 } from 'lucide-react';

import { Episode } from '@/types/episode';
import { PodcastCatalogItem } from '@/types/podcast-catalog';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { fetchPodcastEpisodes } from '@/services/episodes';

import { Header } from '@/components/Header';
import { EpisodeCard } from '@/components/EpisodeCard';
import { EpisodeModal } from '@/components/EpisodeModal';
import { EpisodeGridSkeleton } from '@/components/EpisodeGridSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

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
  feedId: string;
  podcast: PodcastCatalogItem;
  podcastFeed: Episode[];
}

export function PodcastEpisodes({
  feedId,
  podcast,
  podcastFeed,
}: PodcastEpisodesProps) {
  const { searchQuery } = usePodcastSearch();
  const [episodes, setEpisodes] = useState(podcastFeed);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setEpisodes(podcastFeed);
  }, [podcastFeed]);

  const handleRefresh = useCallback(async () => {
    const feed = await fetchPodcastEpisodes(feedId, { fresh: true });
    setEpisodes(feed);
    setPage(1);
  }, [feedId]);

  const { pullDistance, isRefreshing, isReady } = usePullToRefresh({
    onRefresh: handleRefresh,
    enabled: !selectedEpisode,
  });

  const filteredEpisodes = useMemo(() => {
    if (!episodes) return [];
    if (!searchQuery) return episodes;

    const normalizedQuery = normalizeText(searchQuery);
    return episodes.filter((episode: Episode) => {
      const normalizedTitle = normalizeText(episode.title);
      const normalizedDescription = normalizeText(episode.description);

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

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const documentHeight = document.documentElement.scrollHeight;

      if (documentHeight - scrollPosition < 100) {
        if (visibleEpisodes.length < filteredEpisodes.length) {
          setPage((prev) => prev + 1);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleEpisodes.length, filteredEpisodes.length]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  return (
    <>
      <main
        className="page-main transition-transform duration-200 md:transition-none"
        style={{
          transform:
            pullDistance > 0 || isRefreshing
              ? `translateY(${pullDistance}px)`
              : undefined,
        }}
      >
        <div
          className="md:hidden flex items-center justify-center text-base text-muted-foreground overflow-hidden py-2"
          style={{
            height:
              pullDistance > 0 || isRefreshing
                ? Math.max(pullDistance, isRefreshing ? 64 : 0)
                : 0,
          }}
        >
          {isRefreshing ? (
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          ) : isReady ? (
            <span>Solte para atualizar</span>
          ) : pullDistance > 0 ? (
            <span>Puxe para atualizar</span>
          ) : null}
        </div>
        <PodcastEpisodesHeading
          podcastName={podcast.name}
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

export function PodcastEpisodesFallback({
  podcastName,
}: {
  podcastName: string;
}) {
  return (
    <main className="page-main">
      <PodcastEpisodesHeading podcastName={podcastName} loading />
      <EpisodeGridSkeleton />
    </main>
  );
}

function PodcastEpisodesHeading({
  podcastName,
  count = 0,
  loading = false,
}: {
  podcastName: string;
  count?: number;
  loading?: boolean;
}) {
  return (
    <div className="page-heading">
      {loading ? (
        <Skeleton className="mb-3 h-4 w-28 rounded-md bg-primary/20" />
      ) : (
        <p className="mb-3 text-sm font-medium text-primary">
          {count} episódio{count === 1 ? '' : 's'}
        </p>
      )}
      <p className="page-heading-description">
        Ouça os episódios mais recentes de {podcastName}
      </p>
    </div>
  );
}
