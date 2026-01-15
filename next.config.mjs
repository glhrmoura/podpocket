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
    ],
  },
};

export default nextConfig; 