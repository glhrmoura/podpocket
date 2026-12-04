'use client';

import { useLayoutEffect } from 'react';

import { useMeta } from '@/contexts/page-meta-context';

import { Header } from '@/components/Header';
import { PageHeading } from '@/components/PageHeading';
import { PlayedEpisodeItem } from '@/components/PlayedEpisodeItem';
import { usePlaybackHistory } from '@/hooks/use-playback-history';

export function HistoryContent() {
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
        <PageHeading
          title="Lista de reprodução"
          description="Episódios que você começou a ouvir e o progresso de cada um"
        />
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
