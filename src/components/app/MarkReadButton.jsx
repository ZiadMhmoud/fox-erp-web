'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { markNotificationsReadAction } from '@/lib/actions';

export default function MarkReadButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(async () => { await markNotificationsReadAction(); router.refresh(); })} className="btn btn-ghost btn-sm disabled:opacity-60">
      تعليم الكل كمقروء
    </button>
  );
}
