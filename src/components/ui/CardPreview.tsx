'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Card, SUIT_SYMBOLS, SUIT_COLORS } from '@/lib/types';

interface CardPreviewProps {
  card: Card | null;
  onClose: () => void;
}

export function CardPreview({ card, onClose }: CardPreviewProps) {
  if (!card) return null;

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const color = isRed ? SUIT_COLORS.hearts.primary : '#171717';
  const symbol = SUIT_SYMBOLS[card.suit];

  return (
    <AnimatePresence>
      {card && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
          onPointerUp={onClose}
        >
          <motion.div
            initial={{ scale: 0.5, rotateY: -90 }}
            animate={{ scale: 1, rotateY: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            className="relative w-48 h-72 rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Card content */}
            <div className="absolute inset-2 flex flex-col">
              {/* Top left */}
              <div className="flex flex-col items-start">
                <span
                  className="text-3xl font-black"
                  style={{ color }}
                >
                  {card.rank}
                </span>
                <span className="text-2xl" style={{ color }}>
                  {symbol}
                </span>
              </div>

              {/* Center symbol */}
              <div className="flex-1 flex items-center justify-center">
                <span className="text-8xl" style={{ color }}>
                  {symbol}
                </span>
              </div>

              {/* Bottom right (rotated) */}
              <div className="flex flex-col items-end rotate-180">
                <span
                  className="text-3xl font-black"
                  style={{ color }}
                >
                  {card.rank}
                </span>
                <span className="text-2xl" style={{ color }}>
                  {symbol}
                </span>
              </div>
            </div>

            {/* Hint text */}
            <div className="absolute bottom-0 inset-x-0 bg-black/10 py-1 text-center">
              <span className="text-xs text-gray-500">Tap anywhere to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
