'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card as CardType, SUIT_SYMBOLS, SUIT_COLORS } from '@/lib/types';

interface CardHandProps {
  cards: CardType[];
  selectedCardId?: string | null;
  onCardClick?: (card: CardType) => void;
  canPlayCard?: (card: CardType) => boolean;
  isMyTurn?: boolean;
}

// Single card component
function Card({
  card,
  index,
  total,
  isSelected,
  canPlay,
  isMyTurn,
  onClick,
}: {
  card: CardType;
  index: number;
  total: number;
  isSelected: boolean;
  canPlay: boolean;
  isMyTurn: boolean;
  onClick: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const color = isRed ? SUIT_COLORS.hearts.primary : '#171717';
  const symbol = SUIT_SYMBOLS[card.suit];

  // Calculate fan position
  const fanAngle = Math.min(5, 30 / total); // Degrees per card, max 5
  const totalAngle = fanAngle * (total - 1);
  const startAngle = -totalAngle / 2;
  const rotation = startAngle + index * fanAngle;

  // Calculate horizontal offset for overlap
  const cardWidth = 70; // Base card width in pixels
  const overlap = Math.max(0.3, 1 - (total * 0.08)); // More cards = more overlap
  const totalWidth = cardWidth * (1 + (total - 1) * overlap);
  const startX = -totalWidth / 2 + cardWidth / 2;
  const xOffset = startX + index * cardWidth * overlap;

  // Lift effect for interactive states
  const liftAmount = isSelected ? -30 : isHovered && isMyTurn && canPlay ? -15 : 0;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0, rotate: rotation }}
      animate={{
        y: liftAmount,
        opacity: 1,
        rotate: rotation,
        x: xOffset,
        scale: isSelected ? 1.1 : 1,
        zIndex: isSelected ? 100 : isHovered ? 50 : index,
      }}
      exit={{ y: 100, opacity: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
      }}
      whileTap={isMyTurn && canPlay ? { scale: 0.95 } : {}}
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`
        absolute origin-bottom cursor-pointer select-none
        ${!isMyTurn || !canPlay ? 'opacity-60 cursor-not-allowed' : ''}
      `}
      style={{
        width: cardWidth,
        height: cardWidth * 1.4,
        transformOrigin: 'bottom center',
      }}
    >
      {/* Card body */}
      <div
        className={`
          relative w-full h-full rounded-lg shadow-xl
          bg-white border-2 transition-colors duration-200
          ${isSelected ? 'border-active shadow-active/30' : 'border-gray-200'}
          ${isMyTurn && canPlay ? 'hover:border-active/50' : ''}
        `}
      >
        {/* Top-left corner */}
        <div className="absolute top-1 left-1.5 flex flex-col items-center leading-none">
          <span
            className="text-sm font-bold"
            style={{ color }}
          >
            {card.rank}
          </span>
          <span className="text-xs" style={{ color }}>
            {symbol}
          </span>
        </div>

        {/* Center suit */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl" style={{ color }}>
            {symbol}
          </span>
        </div>

        {/* Bottom-right corner (rotated) */}
        <div className="absolute bottom-1 right-1.5 flex flex-col items-center leading-none rotate-180">
          <span
            className="text-sm font-bold"
            style={{ color }}
          >
            {card.rank}
          </span>
          <span className="text-xs" style={{ color }}>
            {symbol}
          </span>
        </div>

        {/* Playable indicator glow */}
        {isMyTurn && canPlay && (
          <div className="absolute inset-0 rounded-lg bg-active/10 animate-pulse pointer-events-none" />
        )}
      </div>
    </motion.div>
  );
}

export function CardHand({
  cards,
  selectedCardId,
  onCardClick,
  canPlayCard,
  isMyTurn = false,
}: CardHandProps) {
  // Memoize card data
  const cardData = useMemo(() => {
    return cards.map((card) => ({
      card,
      isSelected: card.id === selectedCardId,
      canPlay: canPlayCard ? canPlayCard(card) : true,
    }));
  }, [cards, selectedCardId, canPlayCard]);

  return (
    <div className="relative w-full h-32 flex items-end justify-center overflow-visible">
      {/* Invisible container for centering */}
      <div className="relative h-full" style={{ width: '1px' }}>
        <AnimatePresence mode="popLayout">
          {cardData.map(({ card, isSelected, canPlay }, index) => (
            <Card
              key={card.id}
              card={card}
              index={index}
              total={cards.length}
              isSelected={isSelected}
              canPlay={canPlay}
              isMyTurn={isMyTurn}
              onClick={() => {
                if (isMyTurn && canPlay && onCardClick) {
                  onCardClick(card);
                }
              }}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
