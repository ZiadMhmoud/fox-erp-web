import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

// اسم كوكي الجلسة (نفس منطق lib/jwt.js: على HTTPS بادئة __Host-)
const AUTH_COOKIES = ['__Host-fox_token', 'fox_token'];

// المسارات المحمية التي تتطلب تسجيل دخول ووجود JWT ساري المفعول
const PROTECTED_PREFIXES = ['/download/success', '/profile']; // /admin مش هنا: غير الأدمن بيشوف 404 من requireAdmin بدل صفحة دخول

/**
 * تحقق حقيقي من الـ JWT: توقيع HS256 (مقارنة ثابتة الزمن) + exp + audience الجلسة.
 * ملاحظة: ده بيمنع كوكي مزيّف يوصل للصفحات المحمية. الإلغاء بعد الخروج (tokenVersion) بيتفحص في السيرفر (requireUser/getVerifiedUser) لأنه محتاج الـ DB.
 */
function verifyJwtPayload(token) {
  const secret = process.env.JWT_SECRET;
  if (!token || typeof token !== 'string' || !secret || secret.length < 32) return null;
  try {
    const [h, p, sig] = token.split('.');
    if (!h || !p || !sig) return null;
    const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
    if (header.alg !== 'HS256') return null;
    const expected = crypto.createHmac('sha256', secret).update(`${h}.${p}`).digest();
    const given = Buffer.from(sig, 'base64url');
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
    const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() >= payload.exp * 1000 || payload.aud !== 'session') return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * دالة الـ Proxy الأساسية (Next 16: proxy.js بديل middleware.js، وممنوع وجود الاتنين مع بعض)
 */
export function proxy(request) {
  const { pathname } = request.nextUrl;

  // قراءة التوكن من الكوكيز
  const token = AUTH_COOKIES.map((n) => request.cookies.get(n)?.value).find(Boolean);

  const user = verifyJwtPayload(token);
  const isAuthenticated = !!user;

  // مسار التنزيل: من غير جلسة صالحة مفيش وصول. ?check=1 (فحص الواجهة) بياخد 401 JSON، والباقي redirect لتسجيل الدخول.
  if (pathname === '/api/download' && !isAuthenticated) {
    if (request.nextUrl.searchParams.get('check') === '1') return NextResponse.json({ ok: false, needLogin: true, error: 'سجّل دخولك الأول' }, { status: 401 });
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('next', `/download/success?platform=${request.nextUrl.searchParams.get('platform') === 'Linux' ? 'Linux' : 'Windows'}`);
    signInUrl.searchParams.set('reason', 'need-login');
    return NextResponse.redirect(signInUrl);
  }

  // 1) فحص المسارات المحمية: لو مش مسجل دخول يتم توجيهه لصفحة الدخول
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isProtected && !isAuthenticated) {
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('next', pathname + request.nextUrl.search);
    signInUrl.searchParams.set('reason', 'need-login');
    return NextResponse.redirect(signInUrl);
  }

  // الأدمن مالوش صفحات العميل (حسابي/التراخيص): بيروح للوحة الإدارة.
  if (user?.role === 'admin' && (pathname === '/profile' || pathname.startsWith('/profile/'))) return NextResponse.redirect(new URL('/admin', request.url));

  // /admin: من غير جلسة صالحة = 404 فورًا (من غير DB). الدور بيتفحص من الـ DB في requireAdmin (مش من الكوكي: ممكن يكون قديم بعد ترقية الحساب).
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!user) return NextResponse.rewrite(new URL('/404', request.url), { status: 404 });
  }

  // ملحوظة أمنية: هنا بنتحقق من التوقيع والانتهاء بس. القرار النهائي في السيرفر (requireUser/requireAdmin/getVerifiedUser بيتحققوا من الـ DB والدور وإلغاء الجلسة).
  // مفيش redirect للمسجّلين من صفحات الدخول (كوكي قديم/حساب اتشال كان هيعمل loop مع requireUser) ومفيش headers بهوية المستخدم.
  return NextResponse.next();
}

// الـ Matcher لتطبيق الـ Middleware على الصفحات فقط واستبعاد الملفات الثابتة والـ APIs
export const config = {
  matcher: [
    '/api/download',
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
