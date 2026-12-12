import { Suspense } from 'react';
import SuccessCelebration from '@/components/download/SuccessCelebration';
import { requireUser } from '@/lib/jwt';

export const metadata = { title: 'تم التحميل', robots: { index: false } };

async function Gate({ searchParams }) {
  const p = (await searchParams)?.platform;
  const platform = p === 'Linux' ? 'Linux' : 'Windows';
  // ممنوع الوصول من غير حساب مؤكّد: بيتحوّل لصفحة الدخول وبيرجع هنا بعد الدخول
  const user = await requireUser(`/download/success?platform=${platform}`);
  return (
    <section className="container-x py-24 lg:py-32">
      <p className="mb-6 text-center text-[14px] text-muted">أهلاً {user.name}</p>
      <SuccessCelebration platform={platform} />
    </section>
  );
}

// مفيش تسجيل للتنزيل هنا (الصفحة ممكن تتفتح/تتحدّث/تتعمل لها prefetch). التسجيل في /api/download وقت التسليم الفعلي بس.
export default function DownloadSuccessPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="container-x py-24 lg:py-32" />}>
      <Gate searchParams={searchParams} />
    </Suspense>
  );
}
