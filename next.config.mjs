/** @type {import('next').NextConfig} */
// React Compiler بيبطّئ التجميع في التطوير ومفيدُه في الإنتاج بس، فبنشغّله في build/start فقط.
const isProd = process.env.NODE_ENV === 'production';

const nextConfig = {
  experimental: {
    agentFeedback: true,
    turbopackRustReactCompiler: isProd,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: isProd,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 604800, // 7 days
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async headers() {
    return [
      {
        // أمان عام: منع sniffing والـ clickjacking (SAMEORIGIN عشان iframe التنزيل) وتسريب الـ referrer. shortcut: مفيش CSP لسه (سكربت الـ boot inline ويحتاج nonce).
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // Public static assets (without content hashes)
        source: '/:all*(svg|jpg|png|webp|avif|ico|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
