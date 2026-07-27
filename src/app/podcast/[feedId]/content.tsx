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
import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { EpisodeCard } from '@/components/EpisodeCard';
import { EpisodeModal } from '@/components/EpisodeModal';
import { EpisodeGridSkeleton } from '@/components/EpisodeGridSkeleton';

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
  const [episodes, setEpisodes] = useState(podcastFeed);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setEpisodes(podcastFeed);
  }, [podcastFeed]);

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
      <main className="page-main">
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
  const countLabel = `${count} episódio${count === 1 ? '' : 's'}`;

  return (
    <div className="page-heading">
      <div className="relative mb-3 h-5 text-sm font-medium leading-5 text-primary">
        <span className={loading ? 'invisible block leading-5' : 'block leading-5'}>
          {loading ? '0000 episódios' : countLabel}
        </span>
        {loading ? (
          <span
            className="absolute left-0 top-1/2 h-3.5 w-[7.5rem] -translate-y-1/2 animate-pulse rounded-sm bg-foreground/15"
            aria-hidden
          />
        ) : null}
      </div>
      <p className="page-heading-description">
        Ouça os episódios mais recentes de {podcastName}
      </p>
    </div>
  );
}
