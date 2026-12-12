import bcrypt from 'bcryptjs';

const COST = 12;
export const MAX_PASSWORD_BYTES = 72; // حد bcrypt: أي حاجة بعد 72 بايت بتتقطع، فبنرفضها من الأول

export const hashPassword = (pw) => bcrypt.hash(pw, COST);

// hash وهمي بنفس الـ cost: لما الحساب مش موجود بنقارن بيه عشان زمن الرد ما يكشفش وجود الإيميل
let dummy;
const getDummy = () => (dummy ??= bcrypt.hash('fox-dummy-password', COST));

export async function verifyPassword(pw, stored) {
  const ok = await bcrypt.compare(pw, stored || (await getDummy()));
  return !!stored && ok;
}
