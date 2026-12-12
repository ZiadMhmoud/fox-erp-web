import PageTransition from '@/components/motion/PageTransition';

// بيخلّي الانتقال بين /download و /download/success يتحرك (الـ template الأب مفتاحه واحد للاتنين).
export default function DownloadTemplate({ children }) {
  return <PageTransition>{children}</PageTransition>;
}
