import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { cmpVersion, latestRelease } from '@/lib/releases';

// نقطة التحديث لتطبيق ويندوز: GET /api/updates/windows?current=1.0.8
// بترجّع بيانات أحدث إصدار (من غير الملف). تنزيل الملف نفسه من /download بمفتاح الترخيص.
export async function GET(req) {
  const p = z.string().regex(/^\d+\.\d+\.\d+$/).safeParse(new URL(req.url).searchParams.get('current'));
  if (!p.success) return NextResponse.json({ error: 'current غير صحيح' }, { status: 400 });
  if (!(await connectDB())) return NextResponse.json({ error: 'الخدمة مش متاحة' }, { status: 503 });
  const rel = await latestRelease('Windows');
  const none = { update: false };
  if (!rel || cmpVersion(rel.version, p.data) <= 0) return NextResponse.json(none, { headers: { 'Cache-Control': 'no-store' } });
  return NextResponse.json(
    {
      update: true,
      version: rel.version,
      notes: rel.notes,
      mandatory: rel.mandatory,
      size: rel.size,
      sha256: rel.sha256,
      url: new URL('/api/updates/windows/download', req.url).toString(),
      publishedAt: rel.createdAt,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
