'use client';

import { motion } from 'framer-motion';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Suit, SUIT_SYMBOLS, SUIT_COLORS } from '@/lib/types';

interface SuitPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (suit: Suit) => void;
}

const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

export function SuitPicker({ isOpen, onClose, onSelect }: SuitPickerProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Choose a suit">
      <div className="grid grid-cols-2 gap-4 py-4">
        {suits.map((suit, index) => {
          const color = SUIT_COLORS[suit];
          const symbol = SUIT_SYMBOLS[suit];

          return (
            <motion.button
              key={suit}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                onSelect(suit);
                onClose();
              }}
              className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl transition-all shadow-lg"
              style={{
                backgroundColor: `${color.primary}30`,
                border: `3px solid ${color.primary}`,
                boxShadow: `0 0 20px ${color.glow}, inset 0 0 30px ${color.glow}`,
              }}
            >
              <span
                className="text-6xl drop-shadow-lg"
                style={{
                  color: color.primary,
                  textShadow: `0 0 20px ${color.primary}, 0 0 40px ${color.glow}`,
                }}
              >
                {symbol}
              </span>
              <span
                className="text-lg font-bold capitalize tracking-wide"
                style={{ color: color.primary }}
              >
                {suit}
              </span>
            </motion.button>
          );
        })}
      </div>
    </BottomSheet>
  );
}
