import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';

// فحص صحة للـ load balancer / مراقبة: 200 لو السيرفر والـ DB شغالين، 503 غير كده. من غير أي تفاصيل داخلية.
export async function GET() {
  const ok = !!(await connectDB());
  return NextResponse.json({ ok }, { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
