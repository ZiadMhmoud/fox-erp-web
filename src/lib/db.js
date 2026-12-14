import mongoose from 'mongoose';

// استعلامات "parameterized": أي filter فيه operators جاية من المستخدم ({"$ne":null}) بيتحوّل لمقارنة قيمة عادية ($eq).
// الـ operators الداخلية المقصودة لازم تتلف بـ mongoose.trusted().
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

const isProd = process.env.NODE_ENV === 'production';
// الإنتاج: مفيش قاعدة محلية افتراضية، والرابط لازم فيه يوزر وباسورد (قاعدة من غير مصادقة = مفتوحة لأي حد يوصلها).
const MONGODB_URI = process.env.MONGODB_URI || (isProd ? '' : 'mongodb://127.0.0.1:27017/fox_erp');
const hasCredentials = /^mongodb(\+srv)?:\/\/[^/@\s]+:[^/@\s]+@/.test(MONGODB_URI);

/**
 * كاش عام لاتصال Mongoose في بيئة التطوير والـ Serverless لمنع تكرار الاتصالات
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }
  if (isProd && !hasCredentials) {
    console.error('[MongoDB] MONGODB_URI ناقص أو من غير يوزر وباسورد: الاتصال مرفوض في الإنتاج');
    return null;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 20, // اتصالات متزامنة مع الـ DB (الافتراضي 100 كتير على سيرفر صغير)
      minPoolSize: 2,
      socketTimeoutMS: 20000,
      serverSelectionTimeoutMS: 3000, // مهلة 3 ثوانٍ حتى لا يعلق الطلب لو تعذر الاتصال بـ MongoDB
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (e) {
    cached.promise = null;
    console.warn('⚠️ [MongoDB] تعذر الاتصال بقاعدة بيانات MongoDB عبر Mongoose:', e.message);
    return null;
  }
}
