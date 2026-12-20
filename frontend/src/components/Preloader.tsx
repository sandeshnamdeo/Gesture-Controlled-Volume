import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

export function Preloader() {
  const [visible, setVisible] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(
      () => setVisible(false),
      reduceMotion ? 180 : 1250,
    );
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Skip intro animation"
          className="preloader"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -18, transition: { duration: 0.4 } }}
        >
          <motion.span
            className="preloader-mark"
            initial={{ scale: 0.92, opacity: 0.6 }}
            animate={{ scale: [0.92, 1.06, 1], opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.85, ease: "easeOut" }}
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="20" />
              <path d="M17 25h5l4-8 5 15 3-7h3" />
              <circle className="mark-dot" cx="17" cy="25" r="2" />
            </svg>
          </motion.span>
          <motion.span
            className="preloader-name"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.2, duration: 0.35 }}
          >
            GESTUREVOL
          </motion.span>
          <span className="preloader-hint">Touch-free audio control</span>
          <span className="preloader-ring" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
