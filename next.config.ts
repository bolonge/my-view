import type { NextConfig } from 'next';

const isStaticExport = process.env.NEXT_STATIC_EXPORT === 'true';

const nextConfig: NextConfig = {
  // Static export for GitHub Pages. Toggled by CI; local `npm run build`
  // stays in default (server) mode so admin and dev features keep working.
  ...(isStaticExport
    ? {
        output: 'export',
        images: { unoptimized: true },
        trailingSlash: true,
      }
    : {
        async redirects() {
          if (process.env.NODE_ENV === 'production') {
            return [
              { source: '/admin', destination: '/', permanent: false },
              { source: '/admin/:path*', destination: '/', permanent: false },
            ];
          }
          return [];
        },
      }),
};

export default nextConfig;
