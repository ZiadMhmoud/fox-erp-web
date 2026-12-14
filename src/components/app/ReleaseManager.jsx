'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toggleReleaseAction } from '@/lib/actions';
import { fmtDate, fmtSize, fmtTime } from '@/lib/fmt';

// رفع إصدار ويندوز (XHR عشان شريط التقدّم) + قائمة الإصدارات مع سحب/إرجاع. الملف بيتبعت stream خام لـ /api/admin/releases.
export default function ReleaseManager({ releases }) {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [pct, setPct] = useState(null);
  const [msg, setMsg] = useState(null);
  const [, start] = useTransition();

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ext = file?.name.toLowerCase().endsWith('.msi') ? 'msi' : 'exe';
    if (!file || !/\.(exe|msi)$/i.test(file.name)) return setMsg({ err: 'اختار ملف .exe أو .msi' });
    const qs = new URLSearchParams({ version: f.get('version'), ext, notes: f.get('notes') || '', mandatory: f.get('mandatory') ? '1' : '0' });
    const x = new XMLHttpRequest();
    x.open('PUT', `/api/admin/releases?${qs}`);
    x.upload.onprogress = (ev) => ev.lengthComputable && setPct(Math.round((ev.loaded / ev.total) * 100));
    x.onload = () => {
      setPct(null);
      let r = {};
      try { r = JSON.parse(x.responseText); } catch {}
      if (r.ok) {
        setMsg({ ok: `اتنشر الإصدار ${r.version}` });
        setFile(null);
        e.target.reset();
        router.refresh();
      } else setMsg({ err: r.error || 'فشل الرفع' });
    };
    x.onerror = () => { setPct(null); setMsg({ err: 'انقطع الاتصال أثناء الرفع' }); };
    setMsg(null);
    setPct(0);
    x.send(file);
  };

  const toggle = (id) => start(async () => { await toggleReleaseAction(id); router.refresh(); });

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card space-y-4 p-6">
        <h2 className="text-[16px] font-semibold">رفع إصدار جديد لتطبيق ويندوز</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[13px] text-muted">
            رقم الإصدار
            <input name="version" dir="ltr" required pattern="\d+\.\d+\.\d+" placeholder="2.5.0" className="field mt-1.5 text-start font-mono" />
          </label>
          <label className="block text-[13px] text-muted">
            ملف التثبيت (.exe / .msi، حتى 1GB)
            <input type="file" accept=".exe,.msi" required onChange={(e) => setFile(e.target.files[0] ?? null)} className="field mt-1.5" />
          </label>
        </div>
        <label className="block text-[13px] text-muted">
          إيه الجديد في الإصدار (بيظهر للمستخدم في التحديث)
          <textarea name="notes" rows="3" maxLength="2000" className="field mt-1.5" />
        </label>
        <label className="flex items-center gap-2 text-[13px] text-muted">
          <input type="checkbox" name="mandatory" /> تحديث إجباري (التطبيق ما يشتغلش من غيره)
        </label>
        {pct !== null && (
          <div className="h-2 overflow-hidden rounded-full bg-fg/10" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
            <div className="h-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        )}
        <div aria-live="polite" className="min-h-5 text-[13px] font-medium">
          {msg?.err && <p role="alert" className="text-err">{msg.err}</p>}
          {msg?.ok && <p className="text-ok">{msg.ok}</p>}
        </div>
        <button type="submit" disabled={pct !== null} className="btn btn-primary disabled:opacity-75">{pct !== null ? `جاري الرفع ${pct}%` : 'رفع ونشر الإصدار'}</button>
      </form>

      <section className="card overflow-hidden">
        <h2 className="border-b border-line px-5 py-4 text-[16px] font-semibold">الإصدارات المنشورة</h2>
        {releases.length === 0 ? (
          <p className="p-6 text-[14px] text-muted">لسه مفيش إصدارات مرفوعة. لحد ما ترفع واحد، التحميل بيستخدم الملف الثابت من private-downloads.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-start text-[14px]">
              <thead className="text-[12px] text-faint">
                <tr className="border-b border-line">
                  {['الإصدار', 'الحجم', 'نُشر', 'الحالة', ''].map((h) => <th key={h} scope="col" className="px-5 py-3 text-start font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {releases.map((r) => (
                  <tr key={r.id} className="border-b border-line align-top last:border-0">
                    <td className="px-5 py-3.5">
                      <div className="font-mono font-medium" dir="ltr">v{r.version}</div>
                      {r.mandatory && <span className="chip">إجباري</span>}
                      {r.notes && <p className="mt-1 max-w-[320px] whitespace-pre-wrap text-[12px] text-muted">{r.notes}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-muted" dir="ltr">{fmtSize(r.size)}</td>
                    <td className="px-5 py-3.5 text-muted" dir="ltr"><span className="block">{fmtDate(r.createdAt)}</span><span className="text-[12px] text-faint">{fmtTime(r.createdAt)}</span></td>
                    <td className={`px-5 py-3.5 font-medium ${r.active ? 'text-ok' : 'text-faint'}`}>{r.active ? 'منشور' : 'مسحوب'}</td>
                    <td className="px-5 py-3.5"><button type="button" onClick={() => toggle(r.id)} className="text-[13px] text-accent-2 hover:underline">{r.active ? 'سحب' : 'إرجاع'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card p-6 text-[13px] leading-7 text-muted">
        <h2 className="mb-2 text-[16px] font-semibold text-fg">ربط نظام التحديث بالتطبيق</h2>
        <p>التطبيق يسأل: <code dir="ltr" className="font-mono">GET /api/updates/windows?current=2.4.0</code> فيرجع <code dir="ltr" className="font-mono">{'{ update, version, notes, mandatory, size, sha256, url }'}</code>.</p>
        <p>لتنزيل الملف يبعت نفس طلب GET على <code dir="ltr" className="font-mono">url</code> مع هيدر <code dir="ltr" className="font-mono">x-license-key</code> بمفتاح ترخيصه (لازم يكون ساري)، ثم يتأكد إن SHA-256 للملف يطابق القيمة المرجّعة قبل التثبيت.</p>
      </section>
    </div>
  );
}
