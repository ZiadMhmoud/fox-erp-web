'use client';

import { useActionState } from 'react';
import { issueLicenseAction } from '@/lib/actions';

// نموذج الأدمن: بعد ما تتأكد من تحويل فودافون كاش، اكتب المفتاح واختار الباقة وهيظهر في حساب المستخدم.
export default function IssueLicenseForm({ emails }) {
  const [state, action, pending] = useActionState(issueLicenseAction, null);
  return (
    <form action={action} className="card space-y-4 p-6">
      <h2 className="text-[16px] font-semibold">إصدار ترخيص بعد الدفع</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-[13px] text-muted">
          إيميل المستخدم
          <input name="email" type="email" dir="ltr" list="license-emails" required className="field mt-1.5 text-start" autoComplete="off" />
          <datalist id="license-emails">{emails.map((e) => <option key={e} value={e} />)}</datalist>
        </label>
        <label className="block text-[13px] text-muted">
          مفتاح التفعيل
          <input name="key" dir="ltr" required className="field mt-1.5 text-start font-mono" placeholder="FOX-XXXX-XXXX-XXXX" autoComplete="off" />
        </label>
        <label className="block text-[13px] text-muted">
          الباقة
          <select name="plan" className="field mt-1.5" defaultValue="أساسي">
            <option value="أساسي">أساسي</option>
            <option value="برو">برو</option>
          </select>
        </label>
        <label className="block text-[13px] text-muted">
          عدد الأجهزة
          <input name="maxDevices" type="number" min="1" max="50" defaultValue="1" required className="field mt-1.5" />
        </label>
        <label className="block text-[13px] text-muted">
          ينتهي في
          <input name="expiresAt" type="date" dir="ltr" required className="field mt-1.5 text-start" />
        </label>
      </div>
      <div aria-live="polite" className="min-h-5 text-[13px] font-medium">
        {state?.ok === false && <p role="alert" className="text-err">{state.error}</p>}
        {state?.ok && <p className="text-ok">{state.done}</p>}
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-75">{pending ? 'جاري الإصدار...' : 'إصدار الترخيص'}</button>
    </form>
  );
}
