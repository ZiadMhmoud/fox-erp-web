'use client';

import Link from 'next/link';

// حدّ الأخطاء العام: بيمنع الصفحة البيضا ويدّي العميل محاولة تانية أو رجوع للرئيسية.
export default function GlobalError({ unstable_retry }) {
  return (
    <main className="container-x grid min-h-screen place-items-center text-center">
      <div>
        <h1 className="text-[clamp(28px,5vw,52px)] font-bold leading-tight">حصلت مشكلة عندنا</h1>
        <p className="mx-auto mt-4 max-w-md text-[17px] leading-8 text-muted">مش ذنبك. جرّب تاني، ولو استمرت ارجع للرئيسية.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => unstable_retry()} className="btn btn-primary">حاول تاني</button>
          <Link href="/" className="btn btn-ghost">الرئيسية</Link>
        </div>
      </div>
    </main>
  );
}
