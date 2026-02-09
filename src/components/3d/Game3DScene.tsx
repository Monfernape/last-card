'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { GameCanvas } from './GameCanvas';
import { Hand3D } from './Hand3D';
import { Deck3D } from './Deck3D';
import { DiscardPile3D } from './DiscardPile3D';
import { CameraRig } from './CameraRig';
import { PenaltyReaction3D } from './PenaltyReaction3D';
import { PlayIndicator3D } from './PlayIndicator3D';
import { Card as CardType, Suit } from '@/lib/types';

interface Game3DSceneProps {
  myCards: CardType[];
  discardPile: CardType[];
  deckCount: number;
  selectedCardId?: string | null;
  activeSuit?: Suit | null;
  direction?: 1 | -1;
  isMyTurn: boolean;
  cameraShake?: boolean;
  penaltyIntensity?: number;
  penaltyActive?: boolean;
  isDealing?: boolean;
  turnStartTime?: number;
  onCardClick?: (card: CardType) => void;
  onDeckClick?: () => void;
  canPlayCard?: (card: CardType) => boolean;
}

// Simple table surface
function Table() {
  return (
    <group position={[0, -0.05, 0]}>
      {/* Main table surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial
          color="#0a0f14"
          roughness={0.85}
          metalness={0.1}
        />
      </mesh>

      {/* Subtle center play area */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[2.5, 64]} />
        <meshStandardMaterial
          color="#0d1520"
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

export function Game3DScene({
  myCards,
  discardPile,
  deckCount,
  selectedCardId,
  activeSuit,
  direction = 1,
  isMyTurn,
  cameraShake = false,
  penaltyIntensity = 0,
  penaltyActive = false,
  isDealing = false,
  turnStartTime = 0,
  onCardClick,
  onDeckClick,
  canPlayCard,
}: Game3DSceneProps) {
  // Scale for deck and discard to make them smaller
  const tableScale = 0.3;

  // Track penalty state for 3D reactions
  const [showPenaltyReaction, setShowPenaltyReaction] = useState(false);
  const penaltyTriggerId = useRef(0);

  // Trigger penalty reaction when penaltyActive becomes true
  useEffect(() => {
    if (penaltyActive) {
      penaltyTriggerId.current += 1;
      setShowPenaltyReaction(true);
      console.log('[Game3DScene] Penalty triggered! Intensity:', penaltyIntensity);
    }
  }, [penaltyActive, penaltyIntensity]);

  const handlePenaltyComplete = useCallback(() => {
    console.log('[Game3DScene] Penalty animation complete');
    setShowPenaltyReaction(false);
  }, []);

  return (
    <GameCanvas>
      {/* Camera controller */}
      <CameraRig
        isMyTurn={isMyTurn}
        shake={cameraShake}
        penaltyIntensity={penaltyIntensity}
      />

      {/* Table surface */}
      <Table />

      {/* Center play area - deck and discard side by side, positioned in middle */}
      <group position={[0, 0, 0.5]} scale={[tableScale, tableScale, tableScale]}>
        {/* Draw deck (left) */}
        <Deck3D
          cardCount={deckCount}
          position={[-3.5, 0, 0]}
          onClick={onDeckClick}
          isMyTurn={isMyTurn}
        />

        {/* Play indicator (center) - shows required suit/rank, direction, and timer */}
        <PlayIndicator3D
          topCard={discardPile[discardPile.length - 1]}
          activeSuit={activeSuit ?? null}
          direction={direction}
          isMyTurn={isMyTurn}
          turnStartTime={turnStartTime}
        />

        {/* Discard pile (right) */}
        <DiscardPile3D
          cards={discardPile}
          position={[3.5, 0, 0]}
          activeSuit={activeSuit}
        />
      </group>

      {/* Player's hand at bottom - positioned lower in view */}
      <Hand3D
        cards={myCards}
        selectedCardId={selectedCardId}
        onCardClick={onCardClick}
        canPlayCard={canPlayCard}
        isMyTurn={isMyTurn}
        isDealing={isDealing}
      />

      {/* 3D Penalty Reactions - disabled for cleaner experience */}
      {/* <PenaltyReaction3D
        key={penaltyTriggerId.current}
        active={showPenaltyReaction}
        intensity={Math.max(2, Math.ceil(penaltyIntensity * 8))}
        targetPosition={[0, 0.5, 2]}
        onComplete={handlePenaltyComplete}
      /> */}
    </GameCanvas>
  );
}
