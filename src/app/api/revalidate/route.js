import crypto from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { revalidateQuerySchema, parse } from '@/lib/schemas';

// مسح كاش بالـ tag. محمي بسر: header "x-revalidate-secret" لازم يطابق REVALIDATE_SECRET في .env.local.
// لو السر مش متحدد الراوت بيرفض كل الطلبات (مش مفتوح لأي حد).
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get('x-revalidate-secret') || '';
  if (!secret || secret.length < 16 || !same(given, secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const q = parse(revalidateQuerySchema, Object.fromEntries(new URL(request.url).searchParams));
    if (!q.ok) return NextResponse.json({ error: q.error }, { status: 400 });
    const { tag } = q.data;

    // Next.js 16: revalidateTag(tag, 'max')
    revalidateTag(tag, 'max');
    return NextResponse.json({ revalidated: true, tag, timestamp: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
