import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getVerifiedUser } from '@/lib/jwt';
import { sameOrigin } from '@/lib/origin';
import { notify } from '@/lib/notify';
import Release from '@/models/Release';

const MAX_BYTES = 1024 ** 3; // 1GB
const DIR = path.join(process.cwd(), 'private-downloads');
const q = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'رقم الإصدار بالشكل 2.5.0'),
  ext: z.enum(['exe', 'msi']),
  notes: z.string().max(2000).default(''),
  mandatory: z.enum(['0', '1']).default('0'),
}).strict();

const json = (body, status = 200) => NextResponse.json(body, { status });

// رفع إصدار ويندوز: الملف بيتبعت كـ body خام (stream) ويتكتب على القرص وهو بيتحسب له sha256 من غير ما يتحمّل كله في الذاكرة.
// الأدمن بس (جلسة + دور من الـ DB).
export async function PUT(req) {
  if (!sameOrigin(req)) return json({ ok: false, error: 'طلب غير مسموح' }, 403);
  let admin;
  try {
    admin = await getVerifiedUser();
  } catch {
    return json({ ok: false, error: 'الخدمة مش متاحة دلوقتي' }, 503);
  }
  if (!admin || admin.role !== 'admin') return json({ ok: false, error: 'غير مسموح' }, 403);

  const p = q.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!p.success) return json({ ok: false, error: p.error.issues[0]?.message || 'بيانات غير صحيحة' }, 400);
  const { version, ext, notes, mandatory } = p.data;

  const size = Number(req.headers.get('content-length') || 0);
  if (!req.body || !size) return json({ ok: false, error: 'الملف فاضي' }, 400);
  if (size > MAX_BYTES) return json({ ok: false, error: 'الملف أكبر من 1GB' }, 413);
  if (!(await connectDB())) return json({ ok: false, error: 'قاعدة البيانات مش متصلة' }, 503);
  if (await Release.exists({ platform: 'Windows', version })) return json({ ok: false, error: 'الإصدار ده مرفوع قبل كده' }, 409);

  const fileName = `Fox-Setup-${version}-x64.${ext}`; // الاسم من السيرفر (مش من المستخدم): مفيش path traversal
  const file = path.join(DIR, fileName);
  const tmp = `${file}.part`;
  fs.mkdirSync(DIR, { recursive: true });

  const hash = crypto.createHash('sha256');
  let got = 0;
  const meter = async function* (src) {
    for await (const c of src) {
      got += c.length;
      if (got > MAX_BYTES) throw new Error('TOO_BIG');
      hash.update(c);
      yield c;
    }
  };
  try {
    await pipeline(Readable.fromWeb(req.body), meter, fs.createWriteStream(tmp));
    fs.renameSync(tmp, file);
  } catch {
    fs.rmSync(tmp, { force: true });
    return json({ ok: false, error: 'فشل الرفع، حاول تاني' }, 500);
  }

  try {
    await Release.create({ version, fileName, size: got, sha256: hash.digest('hex'), notes, mandatory: mandatory === '1', publishedBy: admin.email });
  } catch (e) {
    fs.rmSync(file, { force: true });
    if (e?.code === 11000) return json({ ok: false, error: 'الإصدار ده مرفوع قبل كده' }, 409);
    throw e;
  }
  await notify('release', `اتنشر إصدار ويندوز ${version}`, mandatory === '1' ? 'تحديث إجباري' : '');
  revalidateTag('admin-stats', { expire: 0 });
  return json({ ok: true, version });
}
