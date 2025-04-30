import type { Metadata } from 'next';

import { ThemeProvider } from '@/contexts/ThemeContext';
import { getPodFeed } from '@/services/podcast';

import '@/styles/globals.css';

import { Player } from '@/components/Player';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'PodPocket - Seu player de podcasts favorito',
  description: 'Seu player de podcasts favorito. Ouça seus podcasts favoritos em um só lugar.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const episodes = await getPodFeed();

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Providers episodes={episodes}>
            {children}
            <Player />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
} 