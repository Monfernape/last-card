'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Player, PLAYER_COLOR_VALUES } from '@/lib/types';
import { Crown, AlertTriangle } from 'lucide-react';

// Layout position type matching GameBoard3D
type OpponentPosition = 'top' | 'top-left' | 'top-right' | 'left' | 'right';

interface PlayerSlotProps {
  player: Player;
  isCurrentTurn: boolean;
  position: number;
  layoutPosition?: OpponentPosition;
}

export function PlayerSlot({ player, isCurrentTurn, position, layoutPosition = 'top' }: PlayerSlotProps) {
  const colorValue = PLAYER_COLOR_VALUES[player.color];
  const isOnLastCard = player.cardCount === 1;
  const isSidePosition = layoutPosition === 'left' || layoutPosition === 'right';

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: isCurrentTurn ? 1.05 : 1,
      }}
      transition={{ delay: position * 0.1 }}
      className={`
        relative flex items-center rounded-xl
        ${isSidePosition ? 'gap-1.5 px-2 py-1.5' : 'gap-2 px-3 py-2'}
        ${isCurrentTurn
          ? 'bg-active/20 ring-2 ring-active shadow-lg shadow-active/30'
          : isOnLastCard
          ? 'bg-danger/20 ring-2 ring-danger shadow-lg shadow-danger/30'
          : 'bg-surface/50 backdrop-blur-sm'}
      `}
    >
      {/* Turn indicator glow */}
      {isCurrentTurn && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-active/20"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      {/* Last card warning glow */}
      {isOnLastCard && !isCurrentTurn && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-danger/20"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      {/* Avatar */}
      <div className="relative z-10">
        <motion.div
          className={`rounded-full flex items-center justify-center text-white font-bold shadow-md
            ${isSidePosition ? 'w-6 h-6 text-xs' : 'w-8 h-8 text-sm'}`}
          style={{ backgroundColor: colorValue }}
          animate={isCurrentTurn ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 1, repeat: Infinity }}
        >
          {player.name.charAt(0).toUpperCase()}
        </motion.div>
        {player.isHost && (
          <div className={`absolute -top-1 -right-1 bg-warning rounded-full flex items-center justify-center
            ${isSidePosition ? 'w-3 h-3' : 'w-4 h-4'}`}>
            <Crown className={isSidePosition ? 'w-2 h-2 text-white' : 'w-2.5 h-2.5 text-white'} />
          </div>
        )}
      </div>

      {/* Name and card count */}
      <div className="relative z-10 flex flex-col">
        <span className={`font-medium truncate ${isCurrentTurn ? 'text-active' : 'text-foreground'}
          ${isSidePosition ? 'text-[10px] max-w-[50px]' : 'text-xs max-w-[60px]'}`}>
          {player.name}
        </span>
        <AnimatePresence mode="wait">
          {isOnLastCard ? (
            <motion.div
              key="last-card"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-1"
            >
              <AlertTriangle className="w-3 h-3 text-danger" />
              <span className="text-[10px] font-bold text-danger animate-pulse">
                LAST CARD!
              </span>
            </motion.div>
          ) : (
            <motion.span
              key="card-count"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-foreground/50"
            >
              {player.cardCount} cards
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
