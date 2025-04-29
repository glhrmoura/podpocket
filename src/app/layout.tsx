import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { ThemeProvider } from '@/contexts/ThemeContext';

import '@/styles/globals.css';

import { Player } from '@/components/Player';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'PodPocket',
  description: 'Ouça seus podcasts favoritos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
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