'use client';

import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { PlayerProvider } from '@/contexts/PlayerContext';
import { PageMetaProvider } from '@/contexts/PageMetaContext';

const queryClient = new QueryClient();

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        enableSystem
        attribute="class"
        defaultTheme="system"
        disableTransitionOnChange
      >
        <PlayerProvider>
          <PageMetaProvider>
            {children}
          </PageMetaProvider>
        </PlayerProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
