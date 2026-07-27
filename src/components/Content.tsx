'use client';

import { Episode } from '@/types/podcast';
import { formatDuration, formatPubDate } from '@/utils/format';
import { useState } from 'react';

interface ContentProps {
  episodes: Episode[];
}

export default function Content({ episodes }: ContentProps) {
  const [muted, setMuted] = useState<{ [key: string]: boolean }>({});

  const toggleMute = (episodeId: string) => {
    setMuted(prev => ({
      ...prev,
      [episodeId]: !prev[episodeId]
    }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {episodes.map((episode) => (
        <div key={episode.id} className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-4">
            <h2 className="text-xl font-bold mb-2">{episode.title}</h2>
            <p className="text-gray-600 mb-4">{episode.description}</p>
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>{formatDuration(episode.duration)}</span>
              <span>{formatPubDate(episode.publishedAt)}</span>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={() => toggleMute(episode.id)}
                className="p-2 rounded-full hover:bg-gray-100"
                aria-label={muted[episode.id] ? 'Unmute' : 'Mute'}
              >
                {muted[episode.id] ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>
              <audio
                controls
                className="flex-1"
                muted={muted[episode.id]}
                preload="none"
              >
                <source src={episode.audioUrl} type="audio/mpeg" />
                Seu navegador não suporta o elemento de áudio.
              </audio>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
} 