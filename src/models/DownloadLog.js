import mongoose from 'mongoose';

const DownloadLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    userName: { type: String, default: '' },
    platform: { type: String, required: true, enum: ['Windows', 'Linux'], index: true },
    version: { type: String, default: '2.4.0' },
    fileName: { type: String, default: '' },
    device: { type: String, enum: ['desktop', 'mobile', 'tablet'], default: 'desktop' },
    os: { type: String, default: '' },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    downloadedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.DownloadLog) mongoose.deleteModel('DownloadLog');

export default mongoose.models.DownloadLog || mongoose.model('DownloadLog', DownloadLogSchema);
