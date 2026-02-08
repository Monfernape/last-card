'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useGameStore,
  useMyCards,
  useIsMyTurn,
  usePlayers,
  useCurrentPlayerIndex,
  usePendingPenalty,
  useActiveSuit,
  useDirection,
  useTopCard,
} from '@/stores/gameStore';
import { Card, CardBack } from './Card';
import { PlayerSlot } from './PlayerSlot';
import { SuitPicker } from './SuitPicker';
import { GameOverScreen } from '@/components/screens/GameOverScreen';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { Suit, Card as CardType, SUIT_SYMBOLS } from '@/lib/types';
import {
  RotateCcw,
  RotateCw,
  AlertTriangle,
  Layers,
  Hand,
} from 'lucide-react';

interface GameBoardProps {
  onPlayCard: (cardId: string, declaredSuit?: Suit) => void;
  onDrawCard: () => void;
  onAnnounceLastCard: () => void;
  onPlayAgain: () => void;
}

export function GameBoard({
  onPlayCard,
  onDrawCard,
  onAnnounceLastCard,
  onPlayAgain,
}: GameBoardProps) {
  const { showToast } = useToast();

  const playerId = useGameStore((state) => state.playerId);
  const gameState = useGameStore((state) => state.gameState);
  const myCards = useMyCards();
  const isMyTurn = useIsMyTurn();
  const players = usePlayers();
  const currentPlayerIndex = useCurrentPlayerIndex();
  const pendingPenalty = usePendingPenalty();
  const activeSuit = useActiveSuit();
  const direction = useDirection();
  const topCard = useTopCard();
  const canPlay = useGameStore((state) => state.canPlay);

  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
  const [showSuitPicker, setShowSuitPicker] = useState(false);
  const [hasAnnouncedLastCard, setHasAnnouncedLastCard] = useState(false);

  // Reset announced state when card count changes
  useEffect(() => {
    if (myCards.length !== 2) {
      setHasAnnouncedLastCard(false);
    }
  }, [myCards.length]);

  // Get current player for turn indicator
  const currentPlayer = players[currentPlayerIndex];

  // Position other players around the board
  const otherPlayers = players.filter((p) => p.id !== playerId);
  const me = players.find((p) => p.id === playerId);

  const handleCardClick = (card: CardType) => {
    if (!isMyTurn) {
      showToast('warning', "It's not your turn");
      return;
    }

    if (!canPlay(card)) {
      showToast('warning', "You can't play this card");
      return;
    }

    // If it's a Jack, show suit picker
    if (card.rank === 'J') {
      setSelectedCard(card);
      setShowSuitPicker(true);
      return;
    }

    onPlayCard(card.id);
    setSelectedCard(null);
  };

  const handleSuitSelect = (suit: Suit) => {
    if (selectedCard) {
      onPlayCard(selectedCard.id, suit);
      setSelectedCard(null);
      setShowSuitPicker(false);
    }
  };

  const handleDrawCard = () => {
    if (!isMyTurn) {
      showToast('warning', "It's not your turn");
      return;
    }

    onDrawCard();
  };

  const handleAnnounceLastCard = () => {
    onAnnounceLastCard();
    setHasAnnouncedLastCard(true);
    showToast('info', 'Last Card announced!');
  };

  // Show game over screen
  if (gameState?.status === 'finished') {
    return <GameOverScreen onPlayAgain={onPlayAgain} />;
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background relative overflow-hidden">
      {/* Animated background based on active suit */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: activeSuit
            ? `radial-gradient(ellipse at center, var(--${activeSuit}-glow) 0%, transparent 70%)`
            : 'transparent',
        }}
      />

      {/* Top area - Other players */}
      <div className="relative z-10 p-4">
        <div className="flex justify-center gap-4 flex-wrap">
          {otherPlayers.map((player, index) => (
            <PlayerSlot
              key={player.id}
              player={player}
              isCurrentTurn={players[currentPlayerIndex]?.id === player.id}
              position={index}
            />
          ))}
        </div>
      </div>

      {/* Middle area - Game table */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6 relative z-10 p-4">
        {/* Direction indicator */}
        <motion.div
          animate={{ rotate: direction === 1 ? 0 : 180 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="flex items-center gap-2 text-foreground/40"
        >
          {direction === 1 ? (
            <RotateCcw className="w-5 h-5" />
          ) : (
            <RotateCw className="w-5 h-5" />
          )}
          <span className="text-sm">
            {direction === 1 ? 'Counter-clockwise' : 'Clockwise'}
          </span>
        </motion.div>

        {/* Penalty warning */}
        <AnimatePresence>
          {pendingPenalty > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2 px-4 py-2 bg-danger/20 rounded-full text-danger"
            >
              <AlertTriangle className="w-5 h-5" />
              <span className="font-bold">+{pendingPenalty} cards pending!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active suit indicator */}
        <AnimatePresence>
          {activeSuit && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`px-4 py-2 rounded-full bg-${activeSuit}/20 text-${activeSuit} flex items-center gap-2`}
            >
              <span className="text-2xl">{SUIT_SYMBOLS[activeSuit]}</span>
              <span className="font-medium capitalize">{activeSuit} declared</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center pile and deck */}
        <div className="flex items-center gap-8">
          {/* Deck */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDrawCard}
            disabled={!isMyTurn}
            className="relative cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CardBack size="lg" />
            <div className="absolute -bottom-2 -right-2 bg-surface-elevated rounded-full px-2 py-1 text-xs font-medium text-foreground/60 flex items-center gap-1">
              <Layers className="w-3 h-3" />
              {gameState?.deckCount || 0}
            </div>
          </motion.button>

          {/* Discard pile */}
          <div className="relative">
            {topCard && (
              <motion.div
                key={topCard.id}
                initial={{ scale: 0.8, rotate: -10, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <Card card={topCard} size="lg" disabled />
              </motion.div>
            )}
          </div>
        </div>

        {/* Turn indicator */}
        <motion.div
          animate={{
            opacity: isMyTurn ? 1 : 0.5,
          }}
          className="text-center"
        >
          {isMyTurn ? (
            <motion.p
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="text-lg font-bold text-active animate-pulse-glow"
            >
              Your turn!
            </motion.p>
          ) : (
            <p className="text-foreground/60">
              {currentPlayer?.name}&apos;s turn
            </p>
          )}
        </motion.div>
      </div>

      {/* Bottom area - My hand */}
      <div className="relative z-10 p-4 pb-6 safe-area-inset-bottom">
        {/* Last card button */}
        <AnimatePresence>
          {myCards.length === 2 && !hasAnnouncedLastCard && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex justify-center mb-4"
            >
              <Button
                onClick={handleAnnounceLastCard}
                className="bg-gradient-to-r from-warning to-danger animate-pulse"
              >
                <Hand className="w-5 h-5" />
                Last Card!
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* My cards */}
        <div className="flex justify-center">
          <div
            className="flex"
            style={{
              marginLeft: Math.min(0, (myCards.length - 5) * -15),
            }}
          >
            {myCards.map((card, index) => {
              const canPlayThis = isMyTurn && canPlay(card);
              const offset = Math.min(25, 150 / myCards.length);

              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  style={{
                    marginLeft: index === 0 ? 0 : -offset,
                    zIndex: selectedCard?.id === card.id ? 100 : index,
                  }}
                >
                  <Card
                    card={card}
                    onClick={() => handleCardClick(card)}
                    selected={selectedCard?.id === card.id}
                    disabled={!canPlayThis}
                    size="md"
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* My info */}
        {me && (
          <div className="flex justify-center mt-3">
            <div className="flex items-center gap-2 text-sm text-foreground/60">
              <span className="font-medium text-foreground">{me.name}</span>
              <span>• {myCards.length} cards</span>
            </div>
          </div>
        )}
      </div>

      {/* Suit picker modal */}
      <SuitPicker
        isOpen={showSuitPicker}
        onClose={() => setShowSuitPicker(false)}
        onSelect={handleSuitSelect}
      />
    </div>
  );
}
