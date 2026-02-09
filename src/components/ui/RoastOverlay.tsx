'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ServerRoastMessage } from '@/lib/types';

interface RoastOverlayProps {
  roast: ServerRoastMessage | null;
  onComplete: () => void;
}

export function RoastOverlay({ roast, onComplete }: RoastOverlayProps) {
  // Auto-dismiss after a short time
  useEffect(() => {
    if (roast) {
      const timer = setTimeout(() => {
        onComplete();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [roast, onComplete]);

  if (!roast) return null;

  const isAngry = roast.theme === 'angry';

  return (
    <AnimatePresence>
      {roast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div className={`
            px-4 py-3 rounded-xl backdrop-blur-md shadow-lg
            border max-w-[85vw] sm:max-w-md
            ${isAngry
              ? 'bg-red-950/90 border-red-500/40'
              : 'bg-yellow-950/90 border-yellow-500/40'}
          `}>
            {/* Message */}
            <p className={`
              text-center font-bold text-sm sm:text-base leading-tight
              ${isAngry ? 'text-red-100' : 'text-yellow-100'}
            `}>
              {roast.message}
            </p>

            {/* Target info */}
            <p className={`
              text-center text-xs mt-1.5
              ${isAngry ? 'text-red-300/70' : 'text-yellow-300/70'}
            `}>
              {roast.targetPlayerName} +{roast.penaltyCount} cards
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
