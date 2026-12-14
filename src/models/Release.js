import mongoose from 'mongoose';

// إصدار من تطبيق سطح المكتب (ويندوز) بيرفعه الأدمن. الملف نفسه في private-downloads، والـ DB فيها بياناته ونسخة sha256 عشان المحدّث يتأكد منه.
const ReleaseSchema = new mongoose.Schema(
  {
    platform: { type: String, enum: ['Windows'], default: 'Windows', index: true },
    version: { type: String, required: true, match: /^\d+\.\d+\.\d+$/ },
    fileName: { type: String, required: true },
    size: { type: Number, required: true },
    sha256: { type: String, required: true },
    notes: { type: String, default: '', maxlength: 2000 },
    mandatory: { type: Boolean, default: false }, // تحديث إجباري: التطبيق ما يشتغلش من غيره
    active: { type: Boolean, default: true, index: true }, // الأدمن يقدر يسحب الإصدار
    publishedBy: { type: String, default: '' },
  },
  { timestamps: true },
);
ReleaseSchema.index({ platform: 1, version: 1 }, { unique: true });

if (process.env.NODE_ENV !== 'production' && mongoose.models.Release) mongoose.deleteModel('Release');

export default mongoose.models.Release || mongoose.model('Release', ReleaseSchema);
