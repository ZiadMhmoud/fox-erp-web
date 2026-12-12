'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// عدّاد 5 ثواني وبعده رجوع للرئيسية. الرجوع تلقائي (مش حركة) فمفيش مشكلة مع prefers-reduced-motion.
export default function RedirectHome({ seconds = 5 }) {
  const router = useRouter();
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) {
      router.replace('/');
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, router]);

  return <p className="mt-3 text-[15px] text-muted" aria-live="polite">هترجع للرئيسية خلال {left} ثواني</p>;
}
