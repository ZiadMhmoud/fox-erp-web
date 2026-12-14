import { describe, expect, it } from 'vitest';
import { downloadQuerySchema, parse, signInSchema, signUpSchema, verifyOtpSchema } from '@/lib/schemas';
import { REFERRALS } from '@/lib/referral';

const ok = { name: 'سامح', email: 'A@B.co', password: 'Passw0rd!x', referral: REFERRALS[0] };

describe('schemas', () => {
  it('تسجيل صالح بيتنضّف (email lowercase)', () => {
    const p = parse(signUpSchema, ok);
    expect(p.ok).toBe(true);
    expect(p.data.email).toBe('a@b.co');
  });
  it('بيرفض حقول زيادة (mass assignment) وإيميل وباسورد غلط', () => {
    expect(parse(signUpSchema, { ...ok, role: 'admin' }).ok).toBe(false);
    expect(parse(signUpSchema, { ...ok, email: 'x' }).ok).toBe(false);
    expect(parse(signUpSchema, { ...ok, password: '123' }).ok).toBe(false);
  });
  it('بيرفض NoSQL operators', () => {
    expect(parse(signInSchema, { email: { $ne: null }, password: 'x' }).ok).toBe(false);
  });
  it('OTP لازم 6 أرقام', () => {
    expect(parse(verifyOtpSchema, { code: '123456' }).ok).toBe(true);
    expect(parse(verifyOtpSchema, { code: '12345' }).ok).toBe(false);
    expect(parse(verifyOtpSchema, { code: 'abcdef' }).ok).toBe(false);
  });
  it('منصة التنزيل محدودة', () => {
    expect(parse(downloadQuerySchema, { platform: 'Windows' }).ok).toBe(true);
    expect(parse(downloadQuerySchema, { platform: '../etc' }).ok).toBe(false);
  });
});
