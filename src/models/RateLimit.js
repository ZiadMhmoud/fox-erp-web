import mongoose from 'mongoose';

// عدّاد محاولات مشترك بين كل instances (Vercel serverless). مفتاح = الاسم + رقم نافذة الوقت، والـ TTL بيمسحه لوحده.
const RateLimitSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

if (process.env.NODE_ENV !== 'production' && mongoose.models.RateLimit) mongoose.deleteModel('RateLimit');

export default mongoose.models.RateLimit || mongoose.model('RateLimit', RateLimitSchema);
