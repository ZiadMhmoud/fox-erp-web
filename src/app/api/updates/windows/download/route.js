import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { clientIp, rateLimit } from '@/lib/rate';
import { latestRelease } from '@/lib/releases';
import License from '@/models/License';

// تنزيل ملف التحديث: التطبيق بيبعت مفتاح ترخيصه في الهيدر x-license-key. لازم يكون موجود وغير منتهي.
export async function GET(req) {
  const rl = rateLimit(`upd:${clientIp(req)}`, 30, 60 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: 'طلبات كتير' }, { status: 429 });
  const key = (req.headers.get('x-license-key') || '').trim().toUpperCase();
  if (!/^[A-Z0-9-]{8,40}$/.test(key)) return NextResponse.json({ error: 'مفتاح الترخيص مطلوب' }, { status: 401 });
  if (!(await connectDB())) return NextResponse.json({ error: 'الخدمة مش متاحة' }, { status: 503 });
  if (!(await License.exists({ key, expiresAt: mongoose.trusted({ $gt: new Date() }) }))) return NextResponse.json({ error: 'ترخيص غير صالح' }, { status: 403 });

  const rel = await latestRelease('Windows');
  if (!rel) return NextResponse.json({ error: 'مفيش إصدار' }, { status: 404 });
  const file = path.join(process.cwd(), 'private-downloads', rel.fileName);
  if (!fs.existsSync(file)) return NextResponse.json({ error: 'الملف مش موجود' }, { status: 404 });
  return new Response(Readable.toWeb(fs.createReadStream(file)), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(rel.size),
      'Content-Disposition': `attachment; filename="${rel.fileName}"`,
      'X-Content-SHA256': rel.sha256,
      'Cache-Control': 'private, no-store',
    },
  });
}
