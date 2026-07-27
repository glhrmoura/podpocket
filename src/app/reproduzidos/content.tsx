'use client';

import { useLayoutEffect } from 'react';

import { useMeta } from '@/contexts/PageMetaContext';

import { Header } from '@/components/Header';
import { BackButton } from '@/components/BackButton';
import { PlayedEpisodeItem } from '@/components/PlayedEpisodeItem';
import { usePlaybackHistory } from '@/hooks/use-playback-history';

export function ReproduzidosContent() {
  const history = usePlaybackHistory();
  const { title, setTitle, resetMeta } = useMeta();

  useLayoutEffect(() => {
    setTitle('Lista de reprodução');
    return () => resetMeta();
  }, [setTitle, resetMeta]);

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main-sub">
        <div className="page-heading">
          <BackButton className="hidden md:inline-flex mb-4 -ml-3" />
          <p className="text-sm font-medium text-primary mb-3 hidden md:block">
            {history.length} episódio
            {history.length === 1 ? '' : 's'}
          </p>
          <h1 className="page-heading-title hidden md:block">{title}</h1>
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
          <div className="space-y-3 md:space-y-0 catalog-grid">
            {history.map((entry) => (
              <PlayedEpisodeItem key={entry.episodeId} entry={entry} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
