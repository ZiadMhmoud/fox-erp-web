'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';

// جرس إشعارات الأدمن: بيسأل عن عدد غير المقروء كل 30 ثانية (وبس لما التبويب ظاهر).
export default function NotifBell() {
  const [n, setN] = useState(0);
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

  return (
    <Link href="/admin/notifications" aria-label={n ? `${n} إشعار جديد` : 'الإشعارات'} className="relative mx-3 mb-3 flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] font-medium text-muted hover:text-fg lg:mx-4">
      <Icon name="bell" size={18} />
      الإشعارات
      {n > 0 && <span className="ms-auto grid min-w-6 place-items-center rounded-full bg-accent px-1.5 text-[12px] font-bold text-on-accent">{n > 99 ? '99+' : n}</span>}
    </Link>
  );
}
