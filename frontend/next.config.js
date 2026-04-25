/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    allowedRevalidateHeaderKeys: ['authorization'],
  }
};

module.exports = nextConfig;
