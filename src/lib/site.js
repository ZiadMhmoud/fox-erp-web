// عنوان الموقع الأساسي (للـ sitemap وروابط المشاركة). لازم يتضبط NEXT_PUBLIC_SITE_URL في الإنتاج.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
