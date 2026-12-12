'use client';

import dynamic from 'next/dynamic';

const SmoothScroll = dynamic(() => import('@/components/motion/SmoothScroll'), { ssr: false });
const Cursor = dynamic(() => import('@/components/motion/Cursor'), { ssr: false });
const ScrollProgress = dynamic(() => import('@/components/motion/ScrollProgress'), { ssr: false });

export default function MotionProviders() {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <ScrollProgress />
    </>
  );
}
