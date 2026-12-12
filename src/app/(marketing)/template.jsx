import PageTransition from '@/components/motion/PageTransition';

// template (مش layout) عشان بيتعمله remount عند تغيّر الـ segment، فـ enter/exit بيشتغلوا.
export default function MarketingTemplate({ children }) {
  return <PageTransition>{children}</PageTransition>;
}
