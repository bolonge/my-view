import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    if (process.env.NODE_ENV === 'production') {
      return [
        { source: '/admin', destination: '/', permanent: false },
        { source: '/admin/:path*', destination: '/', permanent: false },
      ];
    }
    return [];
  },
};

export default nextConfig;
