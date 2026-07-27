'use client';

import { useState, useEffect, useLayoutEffect, useMemo, useCallback } from 'react';
import { Loader2 } from 'lucide-react';

import { Episode } from '@/types/episode';
import { PodcastCatalogItem } from '@/constants/podcasts';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { getPodFeed } from '@/services/podcast';

import { Header } from '@/components/Header';
import { EpisodeCard } from '@/components/EpisodeCard';
import { EpisodeModal } from '@/components/EpisodeModal';
import { BackButton } from '@/components/BackButton';

const ITEMS_PER_PAGE = 10;

interface PodcastContentProps {
  feedId: string;
  podcast: PodcastCatalogItem;
  podcastFeed?: Episode[];
}

export function PodcastContent({
  feedId,
  podcast,
  podcastFeed = [],
}: PodcastContentProps) {
  const { setTitle, resetMeta } = useMeta();
  const [episodes, setEpisodes] = useState(podcastFeed);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setEpisodes(podcastFeed);
  }, [podcastFeed]);

  useLayoutEffect(() => {
    setTitle(podcast.name);
    return () => resetMeta();
  }, [podcast.name, setTitle, resetMeta]);

  const handleRefresh = useCallback(async () => {
    const feed = await getPodFeed(feedId, { fresh: true });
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
    <div className="page-shell">
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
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
        <div className="page-heading">
          <BackButton className="hidden md:inline-flex mb-4 -ml-3" />
          <p className="text-sm font-medium text-primary mb-3 hidden md:block">
            {filteredEpisodes.length} episódio
            {filteredEpisodes.length === 1 ? '' : 's'}
          </p>
          <h1 className="page-heading-title hidden md:block">{podcast.name}</h1>
          <p className="page-heading-description">
            Ouça os episódios mais recentes de {podcast.name}
          </p>
        </div>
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
      {selectedEpisode && (
        <EpisodeModal
          episode={selectedEpisode}
          isOpen={!!selectedEpisode}
          onClose={() => setSelectedEpisode(null)}
        />
      )}
    </div>
  );
}
