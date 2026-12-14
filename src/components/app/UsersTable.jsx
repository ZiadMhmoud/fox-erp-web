'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import When from './When';

const FILTERS = [
  ['all', 'الكل'],
  ['Windows', 'نزّل Windows'],
  ['Linux', 'نزّل Linux'],
  ['none', 'لسه منزّلش'],
];

// جدول مستخدمين: بحث + فلتر حسب اللي نزّله. كل صف: الإحالة، وقت الانضمام، آخر دخول، وعدد تنزيلات كل منصة مع وقت آخر تنزيل.
export default function UsersTable({ users, searchable = false }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const [busy, setBusy] = useState('');
  const router = useRouter();
  const remove = async (u) => {
    if (!window.confirm(`حذف حساب ${u.name} (${u.email}) نهائيًا مع تراخيصه؟ مفيش تراجع.`)) return;
    setBusy(u.email);
    const r = await fetch('/api/admin/users', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: u.email }) })
      .then((x) => x.json())
      .catch(() => ({ ok: false, error: 'مفيش اتصال بالسيرفر' }));
    setBusy('');
    if (!r.ok) window.alert(r.error || 'حصل خطأ');
    else router.refresh();
  };
  const norm = q.trim().toLowerCase();
  const rows = users.filter((u) => {
    if (norm && !`${u.name} ${u.email}`.toLowerCase().includes(norm)) return false;
    if (f === 'none') return !u.dl.Windows && !u.dl.Linux;
    return f === 'all' || u.dl[f];
  });

  return (
    <div className="card overflow-hidden">
      {searchable && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="relative min-w-[220px] flex-1">
            <Icon name="search" size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="field !ps-10" placeholder="ابحث بالاسم أو البريد" aria-label="بحث في المستخدمين" />
          </div>
          <div role="tablist" className="flex flex-wrap gap-1.5 text-[13px]">
            {FILTERS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={f === k} onClick={() => setF(k)} className={`rounded-full px-3.5 py-1.5 font-medium ${f === k ? 'bg-accent/15 text-accent-2' : 'text-muted hover:bg-fg/5'}`}>{l}</button>
            ))}
          </div>
          <span className="text-[13px] text-faint">{rows.length} من {users.length}</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-start text-[14px]">
          <thead className="text-[12px] text-faint">
            <tr className="border-b border-line">
              {['المستخدم', 'عرف Fox من', 'انضمّ', 'آخر دخول', 'التنزيلات', 'الخطة', ''].map((h) => (
                <th key={h} scope="col" className="px-5 py-3 text-start font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.email} className="border-b border-line last:border-0 align-top">
                <td className="px-5 py-3.5">
                  <div className="font-medium">{u.name}{u.role === 'admin' && <span className="chip ms-2">مدير</span>}</div>
                  <div className="text-[12px] text-faint" dir="ltr">{u.email}</div>
                </td>
                <td className="px-5 py-3.5 text-muted">{u.referral || '-'}</td>
                <td className="px-5 py-3.5 text-muted"><When iso={u.createdAt} /></td>
                <td className="px-5 py-3.5 text-muted"><When iso={u.lastLoginAt} /></td>
                <td className="px-5 py-3.5">
                  {!u.dl.Windows && !u.dl.Linux ? <span className="text-faint">-</span> : (
                    <div className="space-y-1.5">
                      {['Windows', 'Linux'].map((p) => u.dl[p] && (
                        <div key={p} className="flex items-center gap-2 text-[13px]">
                          <Icon name={p === 'Linux' ? 'linux' : 'windows'} size={14} />
                          <span>{p} × {u.dl[p].n}</span>
                          <span className="text-faint"><When iso={u.dl[p].last} /></span>
                        </div>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <span className="chip">{u.plan}</span>
                  <div className={`mt-1 text-[12px] font-medium ${u.status === 'نشط' ? 'text-ok' : 'text-accent-2'}`}>{u.status}</div>
                </td>
                <td className="px-5 py-3.5">
                  {u.role !== 'admin' && (
                    <button type="button" disabled={busy === u.email} onClick={() => remove(u)} className="text-[13px] font-medium text-err hover:underline disabled:opacity-50">
                      {busy === u.email ? 'جاري الحذف...' : 'حذف'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-[14px] text-muted">{users.length ? 'مفيش نتائج مطابقة.' : 'لسه مفيش مستخدمين.'}</p>}
      </div>
    </div>
  );
}
