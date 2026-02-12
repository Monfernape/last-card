'use client';

import { motion } from 'framer-motion';
import { useGameStore, usePlayers } from '@/stores/gameStore';
import { Button } from '@/components/ui/Button';
import { PLAYER_COLOR_VALUES } from '@/lib/types';
import { Trophy, Crown, Medal, RefreshCw, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Confetti } from '@/components/ui/Confetti';

interface GameOverScreenProps {
  onPlayAgain: () => void;
}

export function GameOverScreen({ onPlayAgain }: GameOverScreenProps) {
  const router = useRouter();
  const gameState = useGameStore((state) => state.gameState);
  const players = usePlayers();
  const playerId = useGameStore((state) => state.playerId);
  const me = players.find((p) => p.id === playerId);
  const isHost = me?.isHost ?? false;

  if (!gameState) return null;

  const { rankings, sessionStats, gamesPlayed } = gameState;

  // Get ranked players
  const rankedPlayers = rankings
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean);

  const winner = rankedPlayers[0];
  const loser = rankedPlayers[rankedPlayers.length - 1];
  const isWinner = winner?.id === playerId;
  const isLoser = loser?.id === playerId;

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Confetti for winner */}
      {isWinner && <Confetti />}

      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-success/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-warning/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-8 max-w-md w-full relative z-10"
      >
        {/* Result message */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          className="text-center"
        >
          {isWinner ? (
            <>
              <Trophy className="w-16 h-16 text-warning mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-foreground">You Won!</h1>
              <p className="text-foreground/60 mt-2">Congratulations!</p>
            </>
          ) : isLoser ? (
            <>
              <div className="w-16 h-16 rounded-full bg-danger/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">😢</span>
              </div>
              <h1 className="text-3xl font-bold text-foreground">Better luck next time!</h1>
              <p className="text-foreground/60 mt-2">You finished last</p>
            </>
          ) : (
            <>
              <Medal className="w-16 h-16 text-info mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-foreground">Game Over</h1>
              <p className="text-foreground/60 mt-2">Good game!</p>
            </>
          )}
        </motion.div>

        {/* Rankings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full bg-surface rounded-2xl p-6 border border-border"
        >
          <h2 className="text-sm font-medium text-foreground/60 uppercase tracking-wide mb-4">
            Final Rankings
          </h2>
          <div className="space-y-3">
            {rankedPlayers.map((player, index) => {
              if (!player) return null;
              const colorValue = PLAYER_COLOR_VALUES[player.color];
              const isMe = player.id === playerId;

              return (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={`
                    flex items-center gap-3 p-3 rounded-xl
                    ${isMe ? 'bg-active/10 border border-active/30' : 'bg-surface-elevated'}
                  `}
                >
                  {/* Rank */}
                  <div className="w-8 h-8 flex items-center justify-center">
                    {index === 0 ? (
                      <Crown className="w-6 h-6 text-warning" />
                    ) : index === rankedPlayers.length - 1 ? (
                      <span className="text-lg">💀</span>
                    ) : (
                      <span className="text-lg font-bold text-foreground/40">
                        {index + 1}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: colorValue }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Name */}
                  <span className="flex-1 font-medium text-foreground">
                    {player.name}
                    {isMe && (
                      <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-active/20 text-active">
                        You
                      </span>
                    )}
                  </span>

                  {/* Session score (golf-style: lower is better) */}
                  <span className="text-sm text-foreground/60">
                    {sessionStats[player.id] || 0} pts
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Stats */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-sm text-foreground/40"
        >
          Games played this session: {gamesPlayed}
        </motion.p>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex flex-col gap-3 w-full"
        >
          {isHost ? (
            <Button
              size="lg"
              fullWidth
              onClick={onPlayAgain}
              className="bg-gradient-to-r from-clubs to-spades"
            >
              <RefreshCw className="w-5 h-5" />
              Play Again
            </Button>
          ) : (
            <div className="text-center text-foreground/60 py-3">
              Waiting for host to start a new game...
            </div>
          )}

          <Button
            size="lg"
            variant="secondary"
            fullWidth
            onClick={() => router.push('/')}
          >
            <Home className="w-5 h-5" />
            Leave Room
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
