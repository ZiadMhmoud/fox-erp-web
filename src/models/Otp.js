import mongoose from 'mongoose';

// كود واحد فعّال لكل إيميل. بنخزّن الـ hash بس (HMAC)، والـ TTL index بيمسح المنتهي لوحده.
const OtpSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

if (process.env.NODE_ENV !== 'production' && mongoose.models.Otp) mongoose.deleteModel('Otp');

export default mongoose.models.Otp || mongoose.model('Otp', OtpSchema);
