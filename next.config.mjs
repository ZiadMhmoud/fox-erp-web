/** @type {import('next').NextConfig} */
// React Compiler بيبطّئ التجميع في التطوير ومفيدُه في الإنتاج بس، فبنشغّله في build/start فقط.
const isProd = process.env.NODE_ENV === 'production';

// CSP ثابتة (من غير nonce): الـ nonce بيجبر كل الصفحات تبقى dynamic وبيكسر كاش/prerender الصفحات التسويقية.
// shortcut: 'unsafe-inline' للسكربت لأن Next بيحقن inline scripts. للـ nonce الصارم اقبل إن الصفحات كلها dynamic.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isProd && (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://') ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig = {
  poweredByHeader: false,
  devIndicators: false, // يشيل أيقونة "N" بتاعة Next في وضع التطوير
  compress: true,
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
        // أمان عام: منع sniffing والـ clickjacking (SAMEORIGIN عشان iframe التنزيل) وتسريب الـ referrer.
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // صفحات وAPIs خاصة: ممنوع أي كاش (متصفح أو CDN)
        source: '/:area(admin|profile|api)/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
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
