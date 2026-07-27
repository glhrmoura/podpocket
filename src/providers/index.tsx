'use client';

import { PlayerProvider } from '@/contexts/PlayerContext';
import { PageMetaProvider } from '@/contexts/PageMetaContext';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <PlayerProvider>
      <PageMetaProvider>{children}</PageMetaProvider>
    </PlayerProvider>
  );
}
