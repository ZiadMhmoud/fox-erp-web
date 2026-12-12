import { SITE_URL } from '@/lib/site';

export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/profile', '/api/', '/download/success', '/sign-in', '/sign-up', '/verify-otp'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
