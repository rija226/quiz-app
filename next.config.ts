import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  compiler: { styledComponents: true },
  // Avatar uploads are resized in the browser to 256 px, so 2 MB is plenty.
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
};

export default nextConfig;
