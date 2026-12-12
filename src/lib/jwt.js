import 'server-only';
import { cache } from 'react';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import { connectDB } from './db';
import User from '@/models/User';

export const AUTH_COOKIE_NAME = 'fox_token'; // الجلسة (7 أيام)
export const PENDING_COOKIE_NAME = 'fox_pending'; // بين التسجيل وتأكيد الـ OTP (15 دقيقة)

const cookieBase = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' };

// السر لازم يكون في .env.local (JWT_SECRET) وبطول 32+ حرف. مفيش قيمة افتراضية عشان ما نوقّعش بسر معروف.
export function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error('JWT_SECRET missing or too short (need 32+ chars) in .env.local');
  return s;
}

export const signToken = (payload, expiresIn = '7d') => jwt.sign(payload, secret(), { algorithm: 'HS256', expiresIn });

export function verifyToken(token) {
  try {
    return jwt.verify(token, secret(), { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

// يمنع open-redirect: مسار داخلي فقط
export const safeNext = (n, fallback = '/profile') =>
  typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') && !n.includes('\\') ? n : fallback;

const adminEmails = () => (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
export const roleFor = (email) => (adminEmails().includes(email.toLowerCase()) ? 'admin' : 'user');

export const hashCode = (email, code) => crypto.createHmac('sha256', secret()).update(`${email}:${code}`).digest('hex');

// ── الجلسة ──
export function setSession(res, user) {
  const token = signToken({ id: String(user._id), email: user.email, name: user.name, role: user.role });
  res.cookies.set(AUTH_COOKIE_NAME, token, { ...cookieBase, maxAge: 60 * 60 * 24 * 7 });
}
export function setPending(res, email, next) {
  res.cookies.set(PENDING_COOKIE_NAME, signToken({ email, next, purpose: 'verify' }, '15m'), { ...cookieBase, maxAge: 60 * 15 });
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
  const d = t && verifyToken(t);
  return d?.purpose === 'verify' && d.email ? { email: d.email, next: safeNext(d.next) } : null;
}

// المستخدم من الـ JWT فقط (رخيص). للقرارات الحساسة استخدم getVerifiedUser/requireUser/requireAdmin (بيتأكدوا من الـ DB).
export async function getAuthUser() {
  await atRequestTime();
  const t = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const d = t && verifyToken(t);
  return d?.email ? { id: d.id, email: d.email, name: d.name, role: d.role } : null;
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
  if (hit && hit.exp > Date.now()) return hit.user;
  if (!(await connectDB())) throw new Error('DB_UNAVAILABLE');
  const u = await User.findOne({ email: s.email, emailVerified: true }).lean();
  const user = u ? { id: String(u._id), email: u.email, name: u.name, role: u.role } : null;
  if (userCache.size > 500) userCache.clear();
  userCache.set(s.email, { user, exp: Date.now() + USER_TTL });
  return user;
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
