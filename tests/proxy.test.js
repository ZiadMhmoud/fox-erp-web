import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '@/proxy';

const token = (over = {}) => jwt.sign({ id: '1', email: 'a@b.co', role: 'user', ...over }, process.env.JWT_SECRET, { algorithm: 'HS256', audience: 'session', expiresIn: '1h' });
const req = (path, cookie) => new NextRequest(`https://fox.test${path}`, { headers: cookie ? { cookie: `fox_token=${cookie}` } : {} });

describe('proxy: حماية التنزيل والصفحات الخاصة', () => {
  it('/api/download من غير جلسة يتحوّل لصفحة الدخول', () => {
    const r = proxy(req('/api/download?platform=Windows'));
    expect(r.status).toBe(307);
    expect(r.headers.get('location')).toContain('/sign-in?next=');
  });
  it('/api/download?check=1 من غير جلسة بيرجع 401', async () => {
    const r = proxy(req('/api/download?platform=Windows&check=1'));
    expect(r.status).toBe(401);
    expect((await r.json()).needLogin).toBe(true);
  });
  it('كوكي مزيّف أو موقّع بسر غلط مرفوض', () => {
    expect(proxy(req('/api/download?platform=Windows', 'fake.fake.fake')).status).toBe(307);
    const bad = jwt.sign({ email: 'x@y.z' }, 'another-secret-another-secret-123456', { audience: 'session', expiresIn: '1h' });
    expect(proxy(req('/profile', bad)).status).toBe(307);
  });
  it('جلسة صالحة بتعدّي', () => {
    const r = proxy(req('/api/download?platform=Windows', token()));
    expect(r.headers.get('x-middleware-next')).toBe('1');
  });
  it('توكن منتهي مرفوض', () => {
    const old = jwt.sign({ email: 'a@b.co' }, process.env.JWT_SECRET, { audience: 'session', expiresIn: -10 });
    expect(proxy(req('/profile', old)).status).toBe(307);
  });
  it('/admin من غير جلسة = 404', () => {
    expect(proxy(req('/admin')).status).toBe(404);
  });
});
