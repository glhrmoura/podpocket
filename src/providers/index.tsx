'use client';

import { PlayerProvider } from '@/contexts/player-context';
import { PageMetaProvider } from '@/contexts/page-meta-context';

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
