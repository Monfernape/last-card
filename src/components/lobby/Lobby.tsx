'use client';

import { motion } from 'framer-motion';
import { useGameStore, usePlayers } from '@/stores/gameStore';
import { Button } from '@/components/ui/Button';
import { RoomCode } from './RoomCode';
import { PlayerList } from './PlayerList';
import { Crown, Play, Users } from 'lucide-react';
import { MIN_PLAYERS, MAX_PLAYERS } from '@/lib/types';

interface LobbyProps {
  roomCode: string;
  onStart: () => void;
}

export function Lobby({ roomCode, onStart }: LobbyProps) {
  const players = usePlayers();
  const playerId = useGameStore((state) => state.playerId);
  const me = players.find((p) => p.id === playerId);
  const isHost = me?.isHost ?? false;
  const canStart = players.length >= MIN_PLAYERS && players.length <= MAX_PLAYERS;

  return (
    <div className="min-h-dvh flex flex-col bg-background safe-area-inset-top safe-area-inset-bottom">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-active/20 flex items-center justify-center">
            <Users className="w-5 h-5 text-active" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Game Lobby</h1>
            <p className="text-sm text-foreground/60">
              {players.length}/{MAX_PLAYERS} players
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col p-6 gap-6 overflow-y-auto">
        {/* Room Code */}
        <RoomCode code={roomCode} />

        {/* Player List */}
        <div className="flex-1">
          <h2 className="text-sm font-medium text-foreground/60 uppercase tracking-wide mb-3">
            Players
          </h2>
          <PlayerList players={players} currentPlayerId={playerId} />
        </div>

        {/* Waiting message */}
        {players.length < MIN_PLAYERS && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-4"
          >
            <p className="text-foreground/60">
              Waiting for at least {MIN_PLAYERS} players to join...
            </p>
          </motion.div>
        )}
      </div>

      {/* Footer - Start button */}
      <footer className="px-6 pt-4 border-t border-border safe-area-inset-bottom">
        {isHost ? (
          <Button
            size="lg"
            fullWidth
            onClick={onStart}
            disabled={!canStart}
            className="bg-gradient-to-r from-clubs to-spades"
          >
            <Play className="w-5 h-5" />
            Start Game
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-2 text-foreground/60 py-3">
            <Crown className="w-4 h-4" />
            <span>Waiting for host to start the game...</span>
          </div>
        )}
      </footer>
    </div>
  );
}
