import mongoose from 'mongoose';

// كل تسجيل دخول ناجح: مين ومتى ومن أي نوع جهاز. بيظهر في لوحة الأدمن.
const LoginLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    userName: { type: String, default: '' },
    device: { type: String, enum: ['desktop', 'mobile', 'tablet'], default: 'desktop' },
    os: { type: String, default: '' },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    at: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.LoginLog) mongoose.deleteModel('LoginLog');

export default mongoose.models.LoginLog || mongoose.model('LoginLog', LoginLogSchema);
