import mongoose from 'mongoose';

// ترخيص بيصدره الأدمن بعد تأكيد الدفع (فودافون كاش) وبيظهر في حساب المستخدم. المفتاح بيتكتب يدويًا (لازم يطابق اللي التطبيق بيقبله).
const LicenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    key: { type: String, required: true, unique: true, trim: true, uppercase: true },
    plan: { type: String, required: true },
    maxDevices: { type: Number, required: true, min: 1 },
    expiresAt: { type: Date, required: true },
    issuedBy: { type: String, default: '' },
  },
  { timestamps: true },
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.License) mongoose.deleteModel('License');

export default mongoose.models.License || mongoose.model('License', LicenseSchema);
