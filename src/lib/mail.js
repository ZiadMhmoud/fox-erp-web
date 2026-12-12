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
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:460px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px">
<h2 style="margin:0 0 12px">أهلاً ${esc(name)}</h2>
<p style="color:#444;line-height:1.8">كود تأكيد حسابك في Fox:</p>
<p dir="ltr" style="font-size:34px;letter-spacing:10px;font-weight:700;margin:16px 0;text-align:center">${esc(code)}</p>
<p style="color:#666;font-size:13px;line-height:1.8">الكود صالح 10 دقايق. لو ما طلبتش إنشاء حساب تجاهل الرسالة دي.</p></div>`;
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
