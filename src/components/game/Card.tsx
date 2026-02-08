'use client';

import { motion } from 'framer-motion';
import { Card as CardType, SUIT_SYMBOLS, SUIT_COLORS } from '@/lib/types';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  faceDown?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: { width: 50, height: 70, fontSize: '0.875rem', symbolSize: '1rem' },
  md: { width: 70, height: 98, fontSize: '1.125rem', symbolSize: '1.5rem' },
  lg: { width: 90, height: 126, fontSize: '1.5rem', symbolSize: '2rem' },
};

export function Card({
  card,
  onClick,
  selected = false,
  disabled = false,
  faceDown = false,
  size = 'md',
  className = '',
}: CardProps) {
  const styles = sizeStyles[size];
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const color = isRed ? SUIT_COLORS.hearts.primary : '#171717';
  const symbol = SUIT_SYMBOLS[card.suit];

  return (
    <motion.div
      onClick={disabled ? undefined : onClick}
      whileHover={disabled ? undefined : { y: -8, scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      animate={{
        y: selected ? -16 : 0,
        boxShadow: selected
          ? `0 8px 30px ${SUIT_COLORS[card.suit].glow}`
          : '0 4px 12px rgba(0, 0, 0, 0.3)',
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`
        relative rounded-xl overflow-hidden cursor-pointer select-none
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${selected ? 'ring-2 ring-active' : ''}
        ${className}
      `}
      style={{
        width: styles.width,
        height: styles.height,
      }}
    >
      {faceDown ? (
        // Card back
        <div className="w-full h-full bg-gradient-to-br from-spades to-blue-900 flex items-center justify-center">
          <div className="w-[80%] h-[90%] rounded-lg border-2 border-white/20 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-white/10" />
          </div>
        </div>
      ) : (
        // Card face
        <div className="w-full h-full bg-card-bg flex flex-col p-1.5">
          {/* Top left */}
          <div className="flex flex-col items-center" style={{ color }}>
            <span className="font-bold leading-none" style={{ fontSize: styles.fontSize }}>
              {card.rank}
            </span>
            <span style={{ fontSize: styles.symbolSize }}>{symbol}</span>
          </div>

          {/* Center symbol */}
          <div className="flex-1 flex items-center justify-center">
            <span style={{ fontSize: `calc(${styles.symbolSize} * 1.5)`, color }}>
              {symbol}
            </span>
          </div>

          {/* Bottom right (rotated) */}
          <div
            className="flex flex-col items-center self-end rotate-180"
            style={{ color }}
          >
            <span className="font-bold leading-none" style={{ fontSize: styles.fontSize }}>
              {card.rank}
            </span>
            <span style={{ fontSize: styles.symbolSize }}>{symbol}</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// Card back for opponents and deck
export function CardBack({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const styles = sizeStyles[size];

  return (
    <div
      className={`relative rounded-xl overflow-hidden shadow-lg ${className}`}
      style={{
        width: styles.width,
        height: styles.height,
      }}
    >
      <div className="w-full h-full bg-gradient-to-br from-spades via-indigo-800 to-blue-900 flex items-center justify-center">
        <div className="w-[80%] h-[90%] rounded-lg border-2 border-white/20 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <span className="text-white/40 text-xs font-bold">LC</span>
          </div>
        </div>
      </div>
    </div>
  );
}
