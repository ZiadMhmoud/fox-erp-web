import AuthShell from '@/components/auth/AuthShell';

// الغلاف هنا عشان يفضل مركّب أثناء الانتقال بين sign-in و sign-up و verify-otp
export default function AuthLayout({ children }) {
  return <AuthShell>{children}</AuthShell>;
}
