import mongoose from 'mongoose';

// إشعارات الأدمن: تسجيل جديد، تنزيل، ترخيص، إصدار. بتتمسح تلقائيًا بعد 90 يوم.
const NotificationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['signup', 'login', 'download', 'license', 'release'], required: true },
    title: { type: String, required: true, maxlength: 120 },
    body: { type: String, default: '', maxlength: 300 },
    userEmail: { type: String, default: '' },
    read: { type: Boolean, default: false, index: true },
    createdAt: { type: Date, default: Date.now, index: { expires: 60 * 60 * 24 * 90 } },
  },
  { timestamps: false },
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.Notification) mongoose.deleteModel('Notification');

export default mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
