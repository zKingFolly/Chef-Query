// Shared Motion presets so animations feel consistent across the app.
export const EASE_OUT = [0.2, 0.7, 0.2, 1];

/**
 * For items in a list or grid that can be removed: spread onto a motion element inside
 * <AnimatePresence>. Removed items shrink away and their neighbours glide into the gap (layout).
 */
export const LIST_ITEM = {
  layout: true,
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
  transition: { type: 'spring', stiffness: 400, damping: 34 },
};
