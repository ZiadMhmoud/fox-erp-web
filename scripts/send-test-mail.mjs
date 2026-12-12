// اختبار إعدادات SMTP: بيبعت رسالة كود تجريبية لإيميل معيّن.
// التشغيل:  node --env-file=.env.local scripts/send-test-mail.mjs you@gmail.com
import nodemailer from 'nodemailer';

const to = process.argv[2] || process.env.SMTP_USER;
const { SMTP_HOST, SMTP_PORT = '587', SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
  console.error('SMTP مش مضبوط: املأ SMTP_HOST و SMTP_USER و SMTP_PASS في .env.local (للـ Gmail: App Password).');
  process.exit(1);
}

const t = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
try {
  await t.verify();
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const r = await t.sendMail({ from: MAIL_FROM || SMTP_USER, to, subject: `كود تجريبي من Fox: ${code}`, text: `ده كود تجريبي: ${code}` });
  console.log(`اتبعتت لـ ${to}:`, r.response);
} catch (e) {
  console.error('فشل الإرسال:', e.code || '', e.message);
  process.exit(1);
}
