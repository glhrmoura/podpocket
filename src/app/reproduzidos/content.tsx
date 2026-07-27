'use client';

import { useLayoutEffect } from 'react';

import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { PlayedEpisodeItem } from '@/components/PlayedEpisodeItem';
import { usePlaybackHistory } from '@/hooks/use-playback-history';

export function ReproduzidosContent() {
  const history = usePlaybackHistory();
  const { setMeta } = useMeta();

  useLayoutEffect(() => {
    setMeta({
      title: 'Lista de reprodução',
      icon: 'history',
      parent: null,
    });
  }, [setMeta]);

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main-sub">
        <div className="page-heading">
          <p className="text-sm font-medium text-primary mb-3">
            {history.length} episódio
            {history.length === 1 ? '' : 's'}
          </p>
          <p className="page-heading-description">
            Episódios que você começou a ouvir e o progresso de cada um
          </p>
        </div>
        {history.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Lista vazia</h2>
            <p className="page-empty-description">
              Comece a ouvir um episódio para adicioná-lo à lista.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-5 lg:gap-6">
            {history.map((entry) => (
              <PlayedEpisodeItem key={entry.episodeId} entry={entry} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
