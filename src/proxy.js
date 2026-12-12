import { NextResponse } from 'next/server';

// أسماء الكوكيز المستخدمة للتوثيق بـ JWT
const AUTH_COOKIE = 'fox_token';
const LEGACY_COOKIE = 'fox_session';

// المسارات المحمية التي تتطلب تسجيل دخول ووجود JWT ساري المفعول
const PROTECTED_PREFIXES = ['/download/success', '/profile']; // /admin مش هنا: غير الأدمن بيشوف 404 من requireAdmin بدل صفحة دخول

/**
 * فحص وفك تشفير الـ JWT في بيئة الـ Middleware / Proxy
 * يتحقق من الهيكل الثلاثي وصلاحية تاريخ الانتهاء (exp)
 */
function verifyJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    let jsonStr = '';
    if (typeof Buffer !== 'undefined') {
      jsonStr = Buffer.from(parts[1], 'base64').toString('utf-8');
    } else {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      jsonStr = atob(base64);
    }

    const payload = JSON.parse(jsonStr);

    // التحقق من انتهاء الصلاحية
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }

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
  const token =
    request.cookies.get(AUTH_COOKIE)?.value ||
    request.cookies.get(LEGACY_COOKIE)?.value;

  const user = verifyJwtPayload(token);
  const isAuthenticated = !!user;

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

  // ملحوظة أمنية: التوكن هنا بيتفك بس (من غير التحقق من التوقيع)، فده فحص سريع/تفاؤلي لتوجيه الزائر.
  // القرار الفعلي بيحصل في السيرفر (requireUser/requireAdmin/getVerifiedUser بيتحققوا من التوقيع والـ DB والدور).
  // مفيش redirect للمسجّلين من صفحات الدخول (كوكي قديم/حساب اتشال كان هيعمل loop مع requireUser) ومفيش headers بهوية المستخدم.
  return NextResponse.next();
}

// الـ Matcher لتطبيق الـ Middleware على الصفحات فقط واستبعاد الملفات الثابتة والـ APIs
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
