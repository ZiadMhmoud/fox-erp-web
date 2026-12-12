import { SITE_URL } from '@/lib/site';

const ROUTES = [
  // Navigational & Commercial (الرئيسية)
  { path: '', priority: 1.0, changeFrequency: 'daily' },
  // Transactional (التحميل المباشر)
  { path: '/download', priority: 0.9, changeFrequency: 'weekly' },
  // Commercial Investigation & Transactional (الأسعار والباقات)
  { path: '/pricing', priority: 0.9, changeFrequency: 'weekly' },
  // Informational (التوثيق والقطاعات)
  { path: '/docs', priority: 0.8, changeFrequency: 'weekly' },
  // Navigational (الإصدارات والدعم)
  { path: '/release-notes', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/support', priority: 0.7, changeFrequency: 'weekly' },
  // Legal
  { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'monthly' },
];

export default function sitemap() {
  return ROUTES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}
