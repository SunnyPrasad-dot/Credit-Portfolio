import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const LINES = [
  'Initializing System...',
  'Loading Core...',
  'Power Sync...',
  'Access Granted',
];

export function BootScreen({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (visible < LINES.length) {
      const t = setTimeout(() => setVisible(v => v + 1), 280);
      return () => clearTimeout(t);
    }
    // all lines shown — pause then fade to black
    const t = setTimeout(() => {
      setExiting(true);
      setTimeout(onComplete, 500);
    }, 380);
    return () => clearTimeout(t);
  }, [visible, onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-start justify-center bg-black px-10 sm:px-24 font-mono"
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.45, ease: 'easeIn' }}
    >
      <div className="flex flex-col gap-5">
        {LINES.slice(0, visible).map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-4"
          >
            <span className="text-primary/50 text-xl sm:text-2xl">&gt;</span>
            <span className={`text-xl sm:text-2xl tracking-wide ${
              i === LINES.length - 1
                ? 'text-primary font-bold'
                : 'text-primary/80'
            }`}>
              {line}
              {i === visible - 1 && visible < LINES.length && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="ml-1"
                >_</motion.span>
              )}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
