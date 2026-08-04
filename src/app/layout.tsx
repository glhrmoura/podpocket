import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';

import { ThemeProvider } from '@/contexts/ThemeContext';
import { Providers } from '@/providers';
import { PageViewTracker } from '@/components/PageViewTracker';
import { AppShell } from '@/components/AppShell';
import { Player } from '@/components/Player';
import { appleSplashImages } from '@/lib/apple-splash';
import NextTopLoader from 'nextjs-toploader';

import '@/styles/globals.css';

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://podpocket.vercel.app'
  ),
  title: 'PodPocket - Seu player de podcasts favorito',
  description:
    'Seu player de podcasts favorito. Ouça seus podcasts favoritos em um só lugar.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'PodPocket',
    statusBarStyle: 'black-translucent',
    startupImage: [...appleSplashImages],
  },
  other: {
    'mobile-web-app-capable': 'yes',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: '(function(){try{var t=localStorage.getItem(\'theme\');if(t===\'light\'){document.documentElement.classList.remove(\'dark\');}else{document.documentElement.classList.add(\'dark\');}}catch(e){document.documentElement.classList.add(\'dark\');}})();',
          }}
        />
      </head>
      <body className={figtree.className}>
        <div id="root">
          <ThemeProvider>
            <Providers>
              <NextTopLoader
                color="#29E0A9"
                height={3}
                showSpinner={false}
                shadow="0 0 10px #29E0A9,0 0 5px #29E0A9"
                zIndex={9999}
              />
              <AppShell>
                <PageViewTracker />
                {children}
                <Player />
              </AppShell>
            </Providers>
          </ThemeProvider>
        </div>
      </body>
    </html>
  );
}
