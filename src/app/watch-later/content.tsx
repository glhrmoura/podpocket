'use client';

import { useLayoutEffect } from 'react';

import { useMeta } from '@/contexts/page-meta-context';
import { useWatchLater } from '@/hooks/use-watch-later';

import { Header } from '@/components/Header';
import { PageHeading } from '@/components/PageHeading';
import { WatchLaterEpisodeItem } from '@/components/WatchLaterEpisodeItem';

export function WatchLaterContent() {
  const entries = useWatchLater();
  const { setMeta } = useMeta();

  useLayoutEffect(() => {
    setMeta({
      title: 'Ouvir mais tarde',
      icon: 'watchLater',
      parent: null,
    });
  }, [setMeta]);

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main-sub">
        <PageHeading
          title="Ouvir mais tarde"
          description="Episódios que você salvou para ouvir depois"
        />
        {entries.length === 0 ? (
          <div className="page-empty">
            <h2 className="page-empty-title">Nada salvo ainda</h2>
            <p className="page-empty-description">
              Toque no ícone de relógio em um episódio para salvá-lo aqui.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-5 lg:gap-6">
            {entries.map((entry) => (
              <WatchLaterEpisodeItem key={entry.episodeId} entry={entry} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
