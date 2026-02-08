'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Player, PLAYER_COLOR_VALUES } from '@/lib/types';
import { Crown, Wifi, WifiOff } from 'lucide-react';

interface PlayerListProps {
  players: Player[];
  currentPlayerId: string | null;
}

export function PlayerList({ players, currentPlayerId }: PlayerListProps) {
  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {players.map((player, index) => {
          const isMe = player.id === currentPlayerId;
          const colorValue = PLAYER_COLOR_VALUES[player.color];

          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              className={`
                flex items-center gap-3 p-4 rounded-xl
                ${isMe ? 'bg-active/10 border border-active/30' : 'bg-surface border border-border'}
              `}
            >
              {/* Avatar */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: colorValue }}
              >
                {player.name.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground truncate">
                    {player.name}
                  </span>
                  {isMe && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-active/20 text-active">
                      You
                    </span>
                  )}
                </div>
                {player.isHost && (
                  <div className="flex items-center gap-1 text-sm text-warning">
                    <Crown className="w-3 h-3" />
                    <span>Host</span>
                  </div>
                )}
              </div>

              {/* Connection status */}
              <div className="flex items-center">
                {player.connected ? (
                  <Wifi className="w-4 h-4 text-success" />
                ) : (
                  <WifiOff className="w-4 h-4 text-danger" />
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Empty slots */}
      {[...Array(Math.max(0, 4 - players.length))].map((_, index) => (
        <motion.div
          key={`empty-${index}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: (players.length + index) * 0.05 }}
          className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-border/50"
        >
          <div className="w-10 h-10 rounded-full bg-surface-elevated border border-border flex items-center justify-center">
            <span className="text-foreground/30 text-xl">?</span>
          </div>
          <span className="text-foreground/40">Waiting for player...</span>
        </motion.div>
      ))}
    </div>
  );
}
