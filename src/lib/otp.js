import 'server-only';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Otp from '@/models/Otp';
import { hashCode } from './jwt';

export const OTP_TTL_MS = 10 * 60 * 1000;
export const RESEND_MS = 30 * 1000;
export const MAX_ATTEMPTS = 5;

// كود جديد (6 أرقام عشوائية آمنة). لو لسه ما عدّاش 30 ثانية من آخر إرسال بيرجّع retryAfter.
export async function issueOtp(email) {
  const prev = await Otp.findOne({ email }).lean();
  if (prev && Date.now() - prev.lastSentAt.getTime() < RESEND_MS) {
    return { ok: false, retryAfter: Math.ceil((RESEND_MS - (Date.now() - prev.lastSentAt.getTime())) / 1000) };
  }
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  await Otp.findOneAndUpdate(
    { email },
    { codeHash: hashCode(email, code), attempts: 0, lastSentAt: new Date(), expiresAt: new Date(Date.now() + OTP_TTL_MS) },
    { upsert: true },
  );
  return { ok: true, code, retryAfter: RESEND_MS / 1000 };
}

// بيزوّد المحاولات ذريًا قبل المقارنة (مفيش سباق)، وبعد 5 محاولات غلط الكود بيتقفل لحد ما يتبعت كود جديد.
export async function checkOtp(email, code) {
  const doc = await Otp.findOneAndUpdate({ email, expiresAt: mongoose.trusted({ $gt: new Date() }), attempts: mongoose.trusted({ $lt: MAX_ATTEMPTS }) }, { $inc: { attempts: 1 } }, { new: true }).lean();
  if (!doc) return { ok: false, reason: 'expired' };
  const a = Buffer.from(doc.codeHash, 'hex');
  const b = Buffer.from(hashCode(email, code), 'hex');
  if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
    await Otp.deleteOne({ email });
    return { ok: true };
  }
  return { ok: false, reason: 'wrong', left: MAX_ATTEMPTS - doc.attempts };
}

// لو الإرسال فشل: بنمسح الكود عشان العميل يعيد المحاولة فورًا بدل ما يستنى 30 ثانية على كود ما وصلوش.
export const dropOtp = (email) => Otp.deleteOne({ email }).catch(() => {});

// المتبقي (بالثواني) قبل ما يتفتح زرار إعادة الإرسال، عشان refresh ما يفتحوش بدري
export async function resendWait(email) {
  const o = await Otp.findOne({ email }).lean();
  return o ? Math.max(0, Math.ceil((RESEND_MS - (Date.now() - o.lastSentAt.getTime())) / 1000)) : 0;
}
