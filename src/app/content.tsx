'use client';

import { useState, useEffect, useMemo } from 'react';

import { Episode } from '@/types/episode';
import { normalizeText } from '@/utils/text';
import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { EpisodeCard } from '@/components/EpisodeCard';
import { EpisodeModal } from '@/components/EpisodeModal';

const ITEMS_PER_PAGE = 10;

export function Content({ podcastFeed = [] }: { podcastFeed: Episode[] }) {
  const { resetMeta } = useMeta();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [page, setPage] = useState(1);

  const filteredEpisodes = useMemo(() => {
    if (!podcastFeed) return [];
    if (!searchQuery) return podcastFeed;
    
    const normalizedQuery = normalizeText(searchQuery);
    return podcastFeed.filter((episode: Episode) => {
      const normalizedTitle = normalizeText(episode.title);
      const normalizedDescription = normalizeText(episode.description);
      
      return (
        normalizedTitle.includes(normalizedQuery) ||
        normalizedDescription.includes(normalizedQuery)
      );
    });
  }, [podcastFeed, searchQuery]);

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
          setPage(prev => prev + 1);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleEpisodes.length, filteredEpisodes.length]);

  useEffect(() => {
    resetMeta();
  }, [resetMeta]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);
  
  return (
    <div className="min-h-dvh bg-background">
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <main className="page-main">
        <div className="page-heading">
          <h1 className="page-heading-title">Últimos Episódios</h1>
          <p className="page-heading-description">
            Ouça os episódios mais recentes no PodPocket
          </p>
        </div>
        {filteredEpisodes.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-xl font-bold">Nenhum episódio encontrado</h2>
            <p className="text-muted-foreground mt-2">Tente uma busca diferente.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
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