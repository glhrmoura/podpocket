import type { Metadata } from 'next';
import { Figtree } from 'next/font/google';

import { ThemeProvider } from '@/contexts/ThemeContext';
import { Providers } from '@/providers';
import { getPodFeed } from '@/services/podcast';
import { PageViewTracker } from '@/components/PageViewTracker';

import '@/styles/globals.css';

import { Player } from '@/components/Player';

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
});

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
      <body className={figtree.className}>
        <ThemeProvider>
          <Providers episodes={episodes}>
            <PageViewTracker />
            {children}
            <Player />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
} 