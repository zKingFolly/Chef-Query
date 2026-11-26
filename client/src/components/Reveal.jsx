import { motion } from 'motion/react';

const EASE = [0.2, 0.7, 0.2, 1];

/**
 * Gentle fade-and-rise when scrolled into view (once). Movement is switched off for people who
 * prefer reduced motion (MotionConfig in main.jsx), leaving a plain fade.
 * `as` picks the element: "div" (default), "li", "section", ...
 */
export default function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const Component = motion[as];
  return (
    <Component
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay: delay / 1000 }}
      {...props}
    >
      {children}
    </Component>
  );
}
