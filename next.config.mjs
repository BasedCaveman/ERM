import withPWA from 'next-pwa';

const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  outputFileTracingRoot: new URL('.', import.meta.url).pathname,
};

export default withPWA({
  dest: 'public',
  // App Router registers from the child page. Precache its static HTML with the map.
  register: false,
  dynamicStartUrl: false,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
})(nextConfig);
