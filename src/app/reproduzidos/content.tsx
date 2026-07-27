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
    <div className="min-h-dvh bg-background">
      <Header />
      <main className="page-main-sub">
        <div className="page-heading">
          <BackButton className="hidden md:inline-flex mb-4 -ml-3" />
          <h1 className="page-heading-title hidden md:block">{title}</h1>
          <p className="page-heading-description">
            Episódios que você começou a ouvir e o progresso de cada um
          </p>
        </div>
        {history.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-xl font-bold">Lista vazia</h2>
            <p className="text-muted-foreground mt-2">
              Comece a ouvir um episódio para adicioná-lo à lista.
            </p>
          </div>
        ) : (
          <div className="space-y-3 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6">
            {history.map((entry) => (
              <PlayedEpisodeItem key={entry.episodeId} entry={entry} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
