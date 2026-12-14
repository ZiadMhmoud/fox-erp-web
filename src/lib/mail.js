import 'server-only';
import nodemailer from 'nodemailer';

// SMTP من .env.local: SMTP_HOST, SMTP_PORT (587 أو 465), SMTP_USER, SMTP_PASS, MAIL_FROM
export const mailConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transport;
const getTransport = () => {
  const port = Number(process.env.SMTP_PORT || 587);
  return (transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    // مهل قصيرة: الافتراضي دقيقتين وVercel بيقتل الدالة قبلها، فالعميل مايستلمش كود ولا رسالة خطأ
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  }));
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// بيرمي خطأ لو الإرسال فشل. في التطوير ومن غير SMTP: الكود بيتطبع في الـ terminal بس (مش في الـ production أبدًا).
export async function sendOtpEmail(to, name, code) {
  if (!mailConfigured()) {
    if (process.env.NODE_ENV === 'production') throw new Error('MAIL_NOT_CONFIGURED');
    console.warn(`[mail:dev] SMTP مش مضبوط. كود التأكيد لـ ${to}: ${code}`);
    return { sent: false, dev: true };
  }
  // تصميم الإيميل: جداول + inline styles بس (Gmail/Outlook بيشيلوا الباقي). الألوان من هوية الموقع (برتقالي #ff7a1a، خلفية فاتحة).
  const digits = String(code)
    .split('')
    .map((d) => `<td style="width:46px;height:58px;text-align:center;vertical-align:middle;background:#fff8f1;border:1px solid #f3d9c3;border-radius:12px;font:700 30px/58px Consolas,'Courier New',monospace;color:#1d1109">${esc(d)}</td><td style="width:8px"></td>`)
    .join('');
  const html = `<div dir="rtl" style="margin:0;padding:32px 12px;background:#fff3e8;font-family:Tahoma,'Segoe UI',Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">كودك ${esc(code)}، صالح 10 دقايق.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #f3d9c3">
<tr><td style="height:6px;background:#ff7a1a;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:32px 32px 8px;text-align:right">
<span dir="ltr" style="display:inline-block;font:800 20px/1 Arial,sans-serif;letter-spacing:5px;color:#1d1109">FOX <span style="color:#ff7a1a">ERP</span></span>
</td></tr>
<tr><td style="padding:16px 32px 0;text-align:right">
<h1 style="margin:0;font-size:24px;line-height:1.4;color:#1d1109">أهلاً ${esc(name)}، أكّد حسابك</h1>
<p style="margin:12px 0 0;font-size:15px;line-height:1.9;color:#5a4636">اكتب الكود ده في صفحة التأكيد عشان نفتحلك حسابك ونبدأ التجربة المجانية.</p>
</td></tr>
<tr><td align="center" style="padding:28px 32px 8px">
<table role="presentation" dir="ltr" cellpadding="0" cellspacing="0" style="margin:auto"><tr>${digits}</tr></table>
</td></tr>
<tr><td style="padding:12px 32px 0;text-align:center;font-size:13px;color:#8a735f">الكود صالح <b style="color:#1d1109">10 دقايق</b> ولمرة واحدة.</td></tr>
<tr><td style="padding:28px 32px 32px;text-align:right">
<div style="border-top:1px solid #f3d9c3;padding-top:20px;font-size:13px;line-height:1.9;color:#8a735f">لو ما طلبتش إنشاء حساب في Fox، تجاهل الرسالة دي ومفيش حاجة هتتغيّر. وما تشاركش الكود مع حد، حتى لو قالك إنه من فريق Fox.</div>
</td></tr>
</table>
<p style="margin:16px 0 0;text-align:center;font-size:12px;color:#a58f7a">Fox ERP · كاشير ومخزون وفواتير بيشتغلوا من غير إنترنت</p>
</div>`;
  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: `كود تأكيد حسابك في Fox: ${code}`,
    text: `كود تأكيد حسابك في Fox: ${code} (صالح 10 دقايق)`,
    html,
  });
  return { sent: true };
}

// رسالة فورم الدعم: بتتبعت لـ SUPPORT_INBOX (أو NEXT_PUBLIC_SUPPORT_EMAIL) وReply-To = إيميل العميل. بترمي خطأ لو مفيش وجهة أو SMTP في الإنتاج.
export async function sendContactEmail({ name, email, msg }) {
  const to = process.env.SUPPORT_INBOX || process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  if (!to || !mailConfigured()) {
    if (process.env.NODE_ENV === 'production') throw new Error('MAIL_NOT_CONFIGURED');
    console.warn(`[mail:dev] رسالة دعم من ${email}: ${msg}`);
    return { sent: false, dev: true };
  }
  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    replyTo: email,
    subject: `رسالة دعم من ${name || email}`,
    text: `${name || '-'} <${email}>

${msg}`,
    html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;line-height:1.8"><p><b>${esc(name || '-')}</b> &lt;${esc(email)}&gt;</p><p style="white-space:pre-wrap">${esc(msg)}</p></div>`,
  });
  return { sent: true };
}
