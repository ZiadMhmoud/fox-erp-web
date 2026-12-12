'use client';

import { useRef } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION, inlineSign } from '@/lib/motion';

// fade + translate + blur عند دخول الـ viewport.
// direction: up | down | start | end (start/end بيتعكسوا تلقائيًا مع RTL).
// stagger > 0 => بيحرّك الأبناء المباشرين بدل العنصر نفسه.
// variant="ui": نسخة هادئة (≤ 300ms، بدون blur) لـ Profile/Admin.
export default function Reveal({
  as: Tag = 'div',
  delay = 0,
  direction = 'up',
  stagger = 0,
  variant = 'default',
  className,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const ui = variant === 'ui';

  useMotion(
    (c) => {
      const el = ref.current;
      const targets = stagger ? Array.from(el.children) : [el];
      ready(el);
      if (!c.full) return;
      const distance = ui ? MOTION.dist.sm : MOTION.dist.md;
      const s = inlineSign();
      const from = { up: { y: distance }, down: { y: -distance }, start: { x: s * distance }, end: { x: -s * distance } }[direction];
      gsap.from(targets, {
        ...from,
        autoAlpha: 0,
        ...(ui ? { duration: MOTION.dur.ui } : { filter: `blur(${MOTION.blur}px)` }),
        delay,
        stagger,
        clearProps: 'filter,transform,opacity,visibility',
        scrollTrigger: { trigger: el, start: MOTION.start, once: true },
      });
    },
    ref,
    [delay, direction, stagger, ui],
  );

  return (
    <Tag ref={ref} className={className} {...{ [stagger ? 'data-m-kids' : 'data-m']: '' }} {...rest}>
      {children}
    </Tag>
  );
}
