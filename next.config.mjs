import withPWA from '@ducanh2912/next-pwa';

const nextConfig = {
  swcMinify: true,
  reactStrictMode: true,
  cacheHandler: import.meta.resolve('./cache-handler.js').replace('file://', ''),
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 320, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'uploads.jovemnerd.com.br',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'megaphone.imgix.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'd3t3ozftmdmh3i.cloudfront.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.omnycontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'megaphone-images.spotifycdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.mzstatic.com',
        pathname: '/image/**',
      },
      {
        protocol: 'https',
        hostname: 'www.hipsters.tech',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/favorites',
        destination: '/library',
        permanent: true,
      },
    ];
  },
};

const pwa = withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  dynamicStartUrl: false,
  fallbacks: {
    document: '/offline.html',
  },
  extendDefaultRuntimeCaching: true,
  workboxOptions: {
    runtimeCaching: [
      {
        urlPattern: () => false,
        handler: 'NetworkOnly',
        method: 'GET',
        options: {
          cacheName: 'cross-origin',
        },
      },
    ],
  },
});

export default pwa(nextConfig);
