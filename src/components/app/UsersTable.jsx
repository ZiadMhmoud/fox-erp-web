'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';

// جدول مستخدمين بسيط: بحث بالاسم أو البريد، من غير أي حركة.
export default function UsersTable({ users, searchable = false }) {
  const [q, setQ] = useState('');
  const norm = q.trim().toLowerCase();
  const rows = norm ? users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(norm)) : users;

  return (
    <div className="card overflow-hidden">
      {searchable && (
        <div className="relative border-b border-line p-4">
          <Icon name="search" size={18} className="pointer-events-none absolute start-7 top-1/2 -translate-y-1/2 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="field !ps-11" placeholder="ابحث بالاسم أو البريد" aria-label="بحث في المستخدمين" />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-start text-[14px]">
          <thead className="text-[12px] text-faint">
            <tr className="border-b border-line">
              {['المستخدم', 'الخطة', 'الحالة', 'تاريخ الانضمام'].map((h) => (
                <th key={h} scope="col" className="px-5 py-3 text-start font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.email} className="border-b border-line last:border-0">
                <td className="px-5 py-3.5">
                  <div className="font-medium">{u.name}</div>
                  <div className="text-[12px] text-faint" dir="ltr">{u.email}</div>
                </td>
                <td className="px-5 py-3.5"><span className="chip">{u.plan}</span></td>
                <td className={`px-5 py-3.5 font-medium ${u.status === 'نشط' ? 'text-ok' : 'text-accent-2'}`}>{u.status}</td>
                <td className="px-5 py-3.5 text-muted" dir="ltr">{u.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-[14px] text-muted">{users.length ? `مفيش نتائج مطابقة لـ «${q.trim()}».` : 'لسه مفيش مستخدمين.'}</p>}
      </div>
    </div>
  );
}
