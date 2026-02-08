'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import {
  useGameStore,
  useMyCards,
  useIsMyTurn,
  usePlayers,
  useCurrentPlayerIndex,
  usePendingPenalty,
  useActiveSuit,
  useDirection,
  useLastAction,
} from '@/stores/gameStore';
import { PlayerSlot } from './PlayerSlot';
import { SuitPicker } from './SuitPicker';
import { GameOverScreen } from '@/components/screens/GameOverScreen';
import { useToast } from '@/components/ui/Toast';
import { useFeedback } from '@/hooks/useFeedback';
import { Suit, Card as CardType, SUIT_SYMBOLS } from '@/lib/types';
import {
  AlertTriangle,
  Loader2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';

// Rage click messages for when user keeps clicking when not their turn
const RAGE_MESSAGES = [
  "It's not your turn",
  "Still not your turn...",
  "Patience, grasshopper",
  "Chill! Wait your turn",
  "Clicking faster won't help",
  "Take a deep breath...",
  "Your turn is coming!",
];

// Dynamically import 3D scene to avoid SSR issues
const Game3DScene = dynamic(
  () => import('@/components/3d/Game3DScene').then((mod) => mod.Game3DScene),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-active animate-spin" />
      </div>
    ),
  }
);

interface GameBoard3DProps {
  onPlayCard: (cardId: string, declaredSuit?: Suit) => void;
  onDrawCard: () => void;
  onPlayAgain: () => void;
}

export function GameBoard3D({
  onPlayCard,
  onDrawCard,
  onPlayAgain,
}: GameBoard3DProps) {
  const { showToast } = useToast();
  const { trigger: triggerFeedback } = useFeedback();

  const playerId = useGameStore((state) => state.playerId);
  const gameState = useGameStore((state) => state.gameState);
  const myCards = useMyCards();
  const isMyTurn = useIsMyTurn();
  const players = usePlayers();
  const currentPlayerIndex = useCurrentPlayerIndex();
  const pendingPenalty = usePendingPenalty();
  const activeSuit = useActiveSuit();
  const direction = useDirection();
  const canPlay = useGameStore((state) => state.canPlay);
  const lastAction = useLastAction();

  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
  const [showSuitPicker, setShowSuitPicker] = useState(false);
  const [cameraShake, setCameraShake] = useState(false);
  const [penaltyReactionActive, setPenaltyReactionActive] = useState(false);
  const [showDirectionChange, setShowDirectionChange] = useState(false);

  // Track previous values for change detection
  const prevIsMyTurn = useRef(isMyTurn);
  const prevPenalty = useRef(pendingPenalty);
  const prevDirection = useRef(direction);
  const prevCardCount = useRef(myCards.length);
  const prevActionTimestamp = useRef(lastAction?.timestamp ?? 0);
  const [penaltyCount, setPenaltyCount] = useState(0);

  // Rage click tracking
  const rageClickCountRef = useRef(0);
  const lastNotYourTurnToast = useRef(0);
  const rageResetTimer = useRef<NodeJS.Timeout | null>(null);

  // Trigger feedback on turn change
  useEffect(() => {
    if (isMyTurn && !prevIsMyTurn.current) {
      triggerFeedback('yourTurn');
    }
    prevIsMyTurn.current = isMyTurn;
  }, [isMyTurn, triggerFeedback]);

  // Trigger feedback and 3D reactions on penalty (from pendingPenalty stacking)
  useEffect(() => {
    if (pendingPenalty > 0 && pendingPenalty > prevPenalty.current) {
      setCameraShake(true);
      setTimeout(() => setCameraShake(false), 500);
      triggerFeedback('penalty');
    }
    prevPenalty.current = pendingPenalty;
  }, [pendingPenalty, triggerFeedback]);

  // Trigger 3D penalty reactions when ANY penalty action occurs
  const PENALTY_ACTION_TYPES = [
    'penalty_received',
    'invalid_play_penalty',
  ];

  useEffect(() => {
    if (!lastAction) return;

    // Check if this is a new action we haven't processed
    if (lastAction.timestamp <= prevActionTimestamp.current) return;
    prevActionTimestamp.current = lastAction.timestamp;

    // Check if this is a penalty action targeting the current player
    if (PENALTY_ACTION_TYPES.includes(lastAction.type) && lastAction.playerId === playerId) {
      console.log('[GameBoard3D] 🚨 PENALTY ACTION DETECTED:', lastAction.type, 'count:', lastAction.penaltyCount);

      // Camera shake
      setCameraShake(true);
      setTimeout(() => setCameraShake(false), 500);

      // Set penalty count for intensity
      const count = lastAction.penaltyCount || 2;
      setPenaltyCount(count);

      // Trigger 3D penalty reactions
      console.log('[GameBoard3D] Triggering penalty reaction, count:', count);
      setPenaltyReactionActive(true);
      triggerFeedback('penalty');

      // Reset after a delay to allow re-triggering (longer delay for animation to start)
      setTimeout(() => setPenaltyReactionActive(false), 300);
    }
  }, [lastAction, playerId, triggerFeedback]);

  // Trigger feedback and visual on direction change
  useEffect(() => {
    if (direction !== prevDirection.current && prevDirection.current !== undefined) {
      triggerFeedback('reverse');
      setShowDirectionChange(true);
      // Hide after animation completes
      setTimeout(() => setShowDirectionChange(false), 1500);
    }
    prevDirection.current = direction;
  }, [direction, triggerFeedback]);

  // Trigger feedback when drawing cards (card count increases)
  useEffect(() => {
    if (myCards.length > prevCardCount.current) {
      triggerFeedback('cardDraw');
    }
    prevCardCount.current = myCards.length;
  }, [myCards.length, triggerFeedback]);

  const currentPlayer = players[currentPlayerIndex];
  const otherPlayers = players.filter((p) => p.id !== playerId);

  // Handle "not your turn" with rage click detection
  const handleNotYourTurn = useCallback(() => {
    const now = Date.now();
    const timeSinceLastToast = now - lastNotYourTurnToast.current;

    // Debounce toasts - only show every 800ms minimum
    if (timeSinceLastToast < 800) {
      // Just trigger feedback, no toast spam
      triggerFeedback('error');
      return;
    }

    // Track rage clicks (clicks within 2 seconds)
    if (timeSinceLastToast < 2000) {
      rageClickCountRef.current++;
    } else {
      rageClickCountRef.current = 0;
    }

    // Reset rage count after 2 seconds of no clicks
    if (rageResetTimer.current) {
      clearTimeout(rageResetTimer.current);
    }
    rageResetTimer.current = setTimeout(() => {
      rageClickCountRef.current = 0;
    }, 2000);

    // Pick message based on rage level
    const messageIndex = Math.min(rageClickCountRef.current, RAGE_MESSAGES.length - 1);
    const message = RAGE_MESSAGES[messageIndex];

    triggerFeedback('error');
    showToast('warning', message);
    lastNotYourTurnToast.current = now;
  }, [triggerFeedback, showToast]);

  const handleCardClick = useCallback((card: CardType) => {
    // Read current state directly to avoid stale closure
    const state = useGameStore.getState();
    const currentIsMyTurn = state.isMyTurn;
    const currentCanPlay = state.canPlay;
    const currentPlayerIndex = state.gameState?.currentPlayerIndex;
    const myPlayerId = state.playerId;

    console.log('[handleCardClick] Turn check:', {
      isMyTurn: currentIsMyTurn,
      currentPlayerIndex,
      myPlayerId,
      currentPlayerId: state.gameState?.players[currentPlayerIndex ?? 0]?.id,
    });

    if (!currentIsMyTurn) {
      handleNotYourTurn();
      return;
    }

    if (!currentCanPlay(card)) {
      triggerFeedback('error');
      showToast('warning', "You can't play this card");
      return;
    }

    // If it's a Jack, show suit picker
    if (card.rank === 'J') {
      triggerFeedback('cardSelect');
      setSelectedCard(card);
      setShowSuitPicker(true);
      return;
    }

    // Play the card with feedback
    triggerFeedback('cardPlay');
    onPlayCard(card.id);
    setSelectedCard(null);
  }, [showToast, onPlayCard, triggerFeedback, handleNotYourTurn]);

  const handleSuitSelect = (suit: Suit) => {
    if (selectedCard) {
      triggerFeedback('wildcard');
      onPlayCard(selectedCard.id, suit);
      setSelectedCard(null);
      setShowSuitPicker(false);
    }
  };

  const handleDrawCard = useCallback(() => {
    // Read current state directly to avoid stale closure
    const state = useGameStore.getState();
    const currentIsMyTurn = state.isMyTurn;

    console.log('[handleDrawCard] Turn check:', {
      isMyTurn: currentIsMyTurn,
      currentPlayerIndex: state.gameState?.currentPlayerIndex,
      myPlayerId: state.playerId,
    });

    if (!currentIsMyTurn) {
      handleNotYourTurn();
      return;
    }
    onDrawCard();
  }, [onDrawCard, handleNotYourTurn]);

  // Show game over screen
  if (gameState?.status === 'finished') {
    return <GameOverScreen onPlayAgain={onPlayAgain} />;
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background relative overflow-hidden">
      {/* 3D Game Scene - Full screen with table, deck, discard, and hand */}
      <div className="absolute inset-0">
        <Game3DScene
          myCards={myCards}
          discardPile={gameState?.discardPile || []}
          deckCount={gameState?.deckCount || 0}
          selectedCardId={selectedCard?.id}
          activeSuit={activeSuit}
          isMyTurn={isMyTurn}
          cameraShake={cameraShake}
          penaltyIntensity={Math.max(pendingPenalty, penaltyCount) / 8}
          penaltyActive={penaltyReactionActive}
          onCardClick={handleCardClick}
          onDeckClick={handleDrawCard}
          canPlayCard={canPlay}
        />
      </div>

      {/* 2D Overlay UI - positioned at edges */}
      <div className="relative z-10 flex flex-col h-full pointer-events-none">
        {/* Top bar - Other players (compact) */}
        <div className="p-2 pointer-events-auto">
          <div className="flex justify-center gap-2 flex-wrap">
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

        {/* Right side - Active suit indicator (when Jack played) */}
        <AnimatePresence>
          {activeSuit && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="absolute right-2 top-16 flex items-center gap-2 px-3 py-2 rounded-xl bg-surface/80 backdrop-blur-sm shadow-lg pointer-events-auto"
            >
              <span className="text-2xl">{SUIT_SYMBOLS[activeSuit]}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center - Turn indicator & Penalty */}
        <div className="flex-1 flex flex-col items-center justify-center gap-2">
          {/* Direction change animation */}
          <AnimatePresence>
            {showDirectionChange && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
              >
                <motion.div
                  className="flex items-center gap-4 px-6 py-4 bg-surface/90 backdrop-blur-md rounded-2xl shadow-xl border border-active/30"
                  initial={{ y: -20 }}
                  animate={{ y: 0 }}
                  exit={{ y: 20 }}
                >
                  <motion.div
                    animate={{ rotate: direction === 1 ? [0, -360] : [0, 360] }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    {direction === 1 ? (
                      <RotateCcw className="w-8 h-8 text-active" />
                    ) : (
                      <RotateCw className="w-8 h-8 text-active" />
                    )}
                  </motion.div>
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-foreground">Reversed!</span>
                    <span className="text-sm text-foreground/60">
                      {direction === 1 ? 'Counter-clockwise' : 'Clockwise'}
                    </span>
                  </div>
                  <motion.div
                    animate={{ rotate: direction === 1 ? [0, -360] : [0, 360] }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    {direction === 1 ? (
                      <RotateCcw className="w-8 h-8 text-active" />
                    ) : (
                      <RotateCw className="w-8 h-8 text-active" />
                    )}
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Penalty warning */}
          <AnimatePresence>
            {pendingPenalty > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-danger/90 backdrop-blur-sm rounded-full text-white pointer-events-auto"
              >
                <AlertTriangle className="w-4 h-4" />
                <span className="text-sm font-bold">+{pendingPenalty}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Turn indicator */}
          <motion.div
            animate={{ opacity: isMyTurn ? 1 : 0.5 }}
            className="text-center bg-surface/40 backdrop-blur-sm px-3 py-1.5 rounded-full pointer-events-auto"
          >
            {isMyTurn ? (
              <motion.p
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="text-sm font-bold text-active"
              >
                Your turn!
              </motion.p>
            ) : (
              <p className="text-xs text-foreground/60">{currentPlayer?.name}&apos;s turn</p>
            )}
          </motion.div>
        </div>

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
