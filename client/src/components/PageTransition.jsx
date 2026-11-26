import { motion } from 'motion/react';
import { useLocation } from 'react-router-dom';

/**
 * Fades and lifts each new page in. Keyed by the top-level path segment, so switching tabs
 * inside Me (/me/history -> /me/settings) or changing Explore filters doesn't re-animate the page.
 */
export default function PageTransition({ children }) {
  const { pathname } = useLocation();
  const section = pathname.split('/').slice(0, pathname.startsWith('/recipes/') ? 3 : 2).join('/');

  return (
    <motion.div
      key={section}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
