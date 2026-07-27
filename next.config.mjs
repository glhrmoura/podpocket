import withPWA from '@ducanh2912/next-pwa';

/** @type {import('next').NextConfig} */
const nextConfig = {
  swcMinify: true,
  reactStrictMode: true,
  cacheHandler: import.meta.resolve('./cache-handler.js').replace('file://', ''),
  images: {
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
    ],
  },
};

const pwa = withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  fallbacks: {
    document: '/offline.html',
  },
});

export default pwa(nextConfig); 