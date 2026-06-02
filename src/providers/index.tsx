'use client';

import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { PlayerProvider } from '@/contexts/PlayerContext';
import { PageMetaProvider } from '@/contexts/PageMetaContext';

import { Episode } from '@/types/episode';

const queryClient = new QueryClient();
interface ProvidersProps {
  episodes: Episode[];
  children: React.ReactNode;
}

export function Providers({ children, episodes }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        enableSystem
        attribute="class"
        defaultTheme="system"
        disableTransitionOnChange
      >
        <PlayerProvider episodes={episodes}>
          <PageMetaProvider>
            {children}
          </PageMetaProvider>
        </PlayerProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
} 