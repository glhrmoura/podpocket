import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';

import { ThemeProvider } from '@/contexts/ThemeContext';
import { Providers } from '@/providers';
import { getPodFeed } from '@/services/podcast';
import { PageViewTracker } from '@/components/PageViewTracker';

import '@/styles/globals.css';

import { Player } from '@/components/Player';

import packageJson from '../../package.json';

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PodPocket - Seu player de podcasts favorito',
  description: 'Seu player de podcasts favorito. Ouça seus podcasts favoritos em um só lugar.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'PodPocket',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/icon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icons/icon-72x72.png', sizes: '72x72', type: 'image/png' },
      { url: '/icons/icon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icons/icon-128x128.png', sizes: '128x128', type: 'image/png' },
      { url: '/icons/icon-144x144.png', sizes: '144x144', type: 'image/png' },
      { url: '/icons/icon-152x152.png', sizes: '152x152', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'PodPocket - Seu player de podcasts favorito',
    description: 'Ouça seus podcasts favoritos em um só lugar.',
    type: 'website',
    images: ['/icons/icon-192x192.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#2bc856',
  viewportFit: 'cover',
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
        <div id="root">
          <ThemeProvider>
            <Providers episodes={episodes}>
              <PageViewTracker />
              {children}
              <Player />
              <span className="fixed bottom-2 right-2 z-[1] text-[10px] text-muted-foreground/25 pointer-events-none select-none">
                v{packageJson.version}
              </span>
            </Providers>
          </ThemeProvider>
        </div>
      </body>
    </html>
  );
} 