'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';

// جرس إشعارات الأدمن: بيسأل عن عدد غير المقروء كل 30 ثانية (وبس لما التبويب ظاهر).
export default function NotifBell() {
  const [n, setN] = useState(0);
  const [live, setLive] = useState(null);
  const router = useRouter();
  useEffect(() => {
    let off = false;
    const load = () => {
      if (document.hidden) return;
      fetch('/api/admin/notifications', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : { unread: 0 }))
        .then((d) => !off && setN(d.unread))
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 30_000);
    document.addEventListener('visibilitychange', load);
    return () => {
      off = true;
      clearInterval(t);
      document.removeEventListener('visibilitychange', load);
    };
  }, []);

  // بث لحظي (SSE): إشعار جديد يزوّد العدّاد ويظهر سطره، والصفحة تتحدّث بدون reload. EventSource بيعيد الاتصال لوحده.
  useEffect(() => {
    const es = new EventSource('/api/admin/events');
    let t;
    es.onmessage = (e) => {
      setN((v) => v + 1);
      setLive(JSON.parse(e.data));
      clearTimeout(t);
      t = setTimeout(() => setLive(null), 8000);
      router.refresh();
    };
    return () => { es.close(); clearTimeout(t); };
  }, [router]);

  return (
    <>
    {live && (
      <div role="status" className="fixed end-4 top-4 z-50 max-w-xs rounded-xl border border-accent bg-surface px-4 py-3 text-[14px] shadow-lg">
        <b>{live.title}</b>
        {live.body && <p className="mt-0.5 text-[13px] text-muted">{live.body}</p>}
      </div>
    )}
    <Link href="/admin/notifications" aria-label={n ? `${n} إشعار جديد` : 'الإشعارات'} className="relative mx-3 mb-3 flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] font-medium text-muted hover:text-fg lg:mx-4">
      <Icon name="bell" size={18} />
      الإشعارات
      {n > 0 && <span className="ms-auto grid min-w-6 place-items-center rounded-full bg-accent px-1.5 text-[12px] font-bold text-on-accent">{n > 99 ? '99+' : n}</span>}
    </Link>
    </>
  );
}
