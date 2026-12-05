/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['farcaster-client-data', 'farcaster-web'],
  webpack(config, { isServer }) {
    if (!isServer) {
      // Next 15 embeds an older elliptic in its browser crypto fallback.
      config.resolve.alias['crypto$'] = require.resolve('crypto-browserify');
    }
    return config;
  },
  experimental: {
    largePageDataBytes: 5 * 1024 * 1000,
  },
  // redirects: async () => {
  //   return [
  //     {
  //       source: '/',
  //       destination: '/w/feed/home',
  //     },
  //   ];
  // },
};

module.exports = nextConfig;
