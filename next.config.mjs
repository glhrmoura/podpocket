/** @type {import('next').NextConfig} */
const nextConfig = {
  swcMinify: true,
  reactStrictMode: true,
  cacheHandler: import.meta.resolve('./cache-handler.js').replace('file://', ''),
  images: {
    domains: ['uploads.jovemnerd.com.br'],
  },
};

export default nextConfig; 