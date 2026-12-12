import PageTransition from '@/components/motion/PageTransition';

export default function ProfileTemplate({ children }) {
  return <PageTransition variant="ui">{children}</PageTransition>;
}
