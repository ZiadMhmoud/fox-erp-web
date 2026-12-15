import { Suspense } from 'react';
import Icon from '@/components/ui/Icon';
import MarkReadButton from '@/components/app/MarkReadButton';
import When from '@/components/app/When';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/jwt';
import Notification from '@/models/Notification';

export const metadata = { title: 'الإشعارات', robots: { index: false } };
const ICON = { signup: 'users', login: 'users', download: 'download', license: 'key', release: 'windows' };

async function Notifications() {
  await requireAdmin();
  const rows = (await connectDB()) ? await Notification.find().sort({ createdAt: -1 }).limit(100).lean() : [];
  const unread = rows.filter((n) => !n.read).length;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-bold">الإشعارات{unread > 0 && <span className="ms-3 text-[14px] font-medium text-accent-2">{unread} جديد</span>}</h1>
        {unread > 0 && <MarkReadButton />}
      </div>
      <section className="card overflow-hidden">
        {rows.length === 0 ? (
          <p className="p-6 text-[14px] text-muted">مفيش إشعارات لسه. هتوصلك هنا مع أي تسجيل جديد أو تنزيل أو ترخيص.</p>
        ) : (
          <ul>
            {rows.map((n) => (
              <li key={String(n._id)} className={`flex items-start gap-4 border-b border-line px-5 py-4 last:border-0 ${n.read ? '' : 'bg-accent/5'}`}>
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-fg/5 text-accent-2"><Icon name={ICON[n.type] || 'bell'} size={17} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium">{n.title}</p>
                  {n.body && <p className="text-[13px] text-muted" dir="auto">{n.body}</p>}
                </div>
                <span className="shrink-0 text-[13px] text-muted"><When iso={n.createdAt.toISOString()} /></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminNotificationsPage() {
  return (
    <Suspense fallback={<p className="text-[14px] text-muted">جاري التحميل...</p>}>
      <Notifications />
    </Suspense>
  );
}
