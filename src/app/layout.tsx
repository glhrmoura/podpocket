import type { Metadata } from 'next';

import { ThemeProvider } from '@/contexts/ThemeContext';

import '@/styles/globals.css';

import { Player } from '@/components/Player';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'PodPocket - Seu player de podcasts favorito',
  description: 'Seu player de podcasts favorito. Ouça seus podcasts favoritos em um só lugar.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Providers>
            {children}
            <Player />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
} 