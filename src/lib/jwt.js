import 'server-only';
import { cache } from 'react';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import { connectDB } from './db';
import User from '@/models/User';

// على HTTPS الكوكي بياخد بادئة __Host-: المتصفح يرفضها لو مش Secure أو فيها Domain أو Path غير "/"، فمفيش subdomain يقدر يزرع كوكي مزيّف.
// (من غير HTTPS، زي localhost، بنستخدم الاسم العادي عشان المتصفحات ما ترفضهاش.)
const HTTPS = (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://');
const P = HTTPS ? '__Host-' : '';
export const AUTH_COOKIE_NAME = `${P}fox_token`; // الجلسة (8 ساعات)
export const PENDING_COOKIE_NAME = `${P}fox_pending`; // بين التسجيل وتأكيد الـ OTP (15 دقيقة)
const ISSUER = 'fox-erp';
const SESSION_HOURS = 8; // مدة الجلسة: بعدها لازم تسجّل دخول تاني (التوكن والكوكي بينتهوا مع بعض)

// httpOnly: الجافاسكريبت ما يقدرش يقرا التوكن (XSS ما يسرقوش). lax: الكوكي مبيتبعتش مع POST جاي من موقع تاني (والـ API بتفحص Origin كمان)، وبيتبعت لما حد يفتح رابط عادي للموقع.
const cookieBase = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' };

// السر لازم يكون في .env.local (JWT_SECRET) وبطول 32+ حرف. مفيش قيمة افتراضية عشان ما نوقّعش بسر معروف.
export function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error('JWT_SECRET missing or too short (need 32+ chars) in .env.local');
  return s;
}

// audience بتفرّق توكن الجلسة ('session') عن توكن التأكيد ('verify'): واحد منهم ما ينفعش مكان التاني.
export const signToken = (payload, aud, expiresIn = '7d') => jwt.sign(payload, secret(), { algorithm: 'HS256', expiresIn, issuer: ISSUER, audience: aud });

export function verifyToken(token, aud) {
  try {
    return jwt.verify(token, secret(), { algorithms: ['HS256'], issuer: ISSUER, audience: aud });
  } catch {
    return null;
  }
}

// يمنع open-redirect: مسار داخلي فقط
export const safeNext = (n, fallback = '/profile') =>
  typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') && !n.includes('\\') ? n : fallback;

// الأدمن اللي مفيش وجهة محددة له (الافتراضي /profile) يروح لوحة الإدارة
export const landingFor = (role, next) => (role === 'admin' && next === '/profile' ? '/admin' : next);

// أدمن واحد فقط: أول إيميل في ADMIN_EMAILS. أي إيميل تاني في القائمة بيتجاهل (والـ DB فيها unique index يمنع أدمن تاني).
const adminEmail = () => (process.env.ADMIN_EMAILS || '').split(',')[0].trim().toLowerCase();
export const roleFor = (email) => (adminEmail() && email.toLowerCase() === adminEmail() ? 'admin' : 'user');

// قبل ترقية حساب لأدمن: أي أدمن قديم بيتنزّل وجلساته بتتبطّل. لازم تتنادى بعد connectDB.
export async function ensureSoleAdmin(email) {
  const old = await User.find({ role: 'admin', email: mongoose.trusted({ $ne: email }) }, 'email').lean();
  if (!old.length) return;
  await User.updateMany({ role: 'admin', email: mongoose.trusted({ $ne: email }) }, { $set: { role: 'user' }, $inc: { tokenVersion: 1 } });
  old.forEach((u) => invalidateUser(u.email));
}

export const hashCode = (email, code) => crypto.createHmac('sha256', secret()).update(`${email}:${code}`).digest('hex');

// ── الجلسة ──
export function setSession(res, user) {
  // tv = رقم إصدار الجلسات في الـ DB: لما يزيد (خروج) كل التوكنات القديمة بتتبطّل فعليًا حتى لو اتسرقت
  const token = signToken({ id: String(user._id), email: user.email, name: user.name, role: user.role, tv: user.tokenVersion ?? 0 }, 'session', `${SESSION_HOURS}h`);
  res.cookies.set(AUTH_COOKIE_NAME, token, { ...cookieBase, maxAge: 60 * 60 * SESSION_HOURS });
}
export function setPending(res, email, next) {
  res.cookies.set(PENDING_COOKIE_NAME, signToken({ email, next, purpose: 'verify' }, 'verify', '15m'), { ...cookieBase, maxAge: 60 * 15 });
}
export function clearAuth(res) {
  res.cookies.set(AUTH_COOKIE_NAME, '', { ...cookieBase, maxAge: 0 });
  res.cookies.set(PENDING_COOKIE_NAME, '', { ...cookieBase, maxAge: 0 });
}

// jwt.verify بيستعمل Date.now: لازم نستنى الطلب الفعلي (مش الـ prerender/prefetch) قبل ما نتحقق من التوكن
const atRequestTime = () => connection().catch(() => {});

export async function getPending() {
  await atRequestTime();
  const t = (await cookies()).get(PENDING_COOKIE_NAME)?.value;
  const d = t && verifyToken(t, 'verify');
  return d?.purpose === 'verify' && d.email ? { email: d.email, next: safeNext(d.next) } : null;
}

// المستخدم من الـ JWT فقط (رخيص). للقرارات الحساسة استخدم getVerifiedUser/requireUser/requireAdmin (بيتأكدوا من الـ DB).
export async function getAuthUser() {
  await atRequestTime();
  const t = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const d = t && verifyToken(t, 'session');
  return d?.email ? { id: d.id, email: d.email, name: d.name, role: d.role, tv: d.tv ?? 0 } : null;
}

// مستخدم موجود فعلًا في الـ DB ومؤكّد الإيميل. null لو مفيش جلسة أو الحساب اتشال.
// طبقتين كاش: React cache() (نفس الـ render ما يسألش الـ DB مرتين) + ذاكرة 30 ثانية لكل إيميل (الطلبات المتتالية).
// shortcut: إلغاء حساب أو تغيير دوره بيسري خلال 30 ثانية. استدعي invalidateUser(email) بعد أي تغيير حساس. instance واحد بس.
const USER_TTL = 30_000;
const userCache = (globalThis.__userCache ??= new Map());
export const invalidateUser = (email) => userCache.delete(email);

export const getVerifiedUser = cache(async () => {
  const s = await getAuthUser();
  if (!s) return null;
  const hit = userCache.get(s.email);
  if (hit && hit.exp > Date.now()) return hit.user.tv === s.tv ? hit.user : null;
  if (!(await connectDB())) throw new Error('DB_UNAVAILABLE');
  const u = await User.findOne({ email: s.email, emailVerified: true }).lean();
  const user = u ? { id: String(u._id), email: u.email, name: u.name, role: u.role, plan: u.plan, status: u.status, tv: u.tokenVersion ?? 0 } : null;
  if (!user) return null; // مفيش كاش للـ null: حساب لسه اتأكّد (OTP) لازم يتشاف فورًا
  if (userCache.size > 500) userCache.clear();
  userCache.set(s.email, { user, exp: Date.now() + USER_TTL });
  return user.tv === s.tv ? user : null; // توكن قديم (اتعمل له خروج) = مفيش جلسة
});

export async function requireUser(next = '/profile') {
  const u = await getVerifiedUser();
  if (!u) redirect(`/sign-in?next=${encodeURIComponent(safeNext(next))}`);
  return u;
}

export async function requireAdmin() {
  const u = await getVerifiedUser();
  if (!u || u.role !== 'admin') notFound(); // الأدمن مخفي: أي حد غير الأدمن يشوف صفحة "غير متواجدة" مش صفحة دخول
  return u;
}
