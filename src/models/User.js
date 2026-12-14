import mongoose from 'mongoose';
import { REFERRALS } from '@/lib/referral';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    referral: { type: String, enum: REFERRALS, required: true }, // من أين عرفت Fox؟
    emailVerified: { type: Boolean, default: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    plan: { type: String, default: 'Trial' },
    status: { type: String, default: 'نشط' },
    tokenVersion: { type: Number, default: 0 }, // بيزيد عند الخروج: يبطّل كل الجلسات القديمة
    lastLoginAt: Date,
  },
  { timestamps: true },
);

// أدمن واحد فقط على مستوى الـ DB
UserSchema.index({ role: 1 }, { unique: true, partialFilterExpression: { role: 'admin' } });

// في التطوير الـ HMR بيسيب الموديل القديم متخزّن: بنمسحه عشان تعديلات الـ schema تتطبّق من غير restart
if (process.env.NODE_ENV !== 'production' && mongoose.models.User) mongoose.deleteModel('User');

export default mongoose.models.User || mongoose.model('User', UserSchema);
