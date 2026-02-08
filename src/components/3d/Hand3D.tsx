'use client';

import { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import { useSpring, animated, config } from '@react-spring/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Card3D, CARD_WIDTH } from './Card3D';
import { Card as CardType } from '@/lib/types';

// Debounce time to prevent double-clicks after playing a card
const CLICK_DEBOUNCE_MS = 300;

interface Hand3DProps {
  cards: CardType[];
  selectedCardId?: string | null;
  onCardClick?: (card: CardType) => void;
  canPlayCard?: (card: CardType) => boolean;
  isMyTurn?: boolean;
  isDealing?: boolean;
}

// Individual animated card in hand
function HandCard({
  card,
  index,
  total,
  isSelected,
  canPlay,
  isMyTurn,
  isDealing,
  dealDelay,
  onClick,
}: {
  card: CardType;
  index: number;
  total: number;
  isSelected: boolean;
  canPlay: boolean;
  isMyTurn: boolean;
  isDealing: boolean;
  dealDelay: number;
  onClick: () => void;
}) {
  const [hasDealt, setHasDealt] = useState(!isDealing);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isDealing) {
      setHasDealt(false);
      const timer = setTimeout(() => setHasDealt(true), dealDelay);
      return () => clearTimeout(timer);
    } else {
      setHasDealt(true);
    }
  }, [isDealing, dealDelay]);

  // Calculate fan layout
  const fanConfig = useMemo(() => {
    const maxAngle = Math.min(5, 30 / total);
    const totalAngle = maxAngle * (total - 1);
    const startAngle = totalAngle / 2;

    // Tighter spacing for more cards
    const baseSpacing = CARD_WIDTH * 0.5;
    const spacing = Math.min(baseSpacing, 5 / Math.max(total - 1, 1));

    const normalizedIndex = total === 1 ? 0 : (index / (total - 1)) * 2 - 1;

    const x = normalizedIndex * spacing * (total - 1) / 2;
    const y = index * 0.02; // Stack order
    const z = -Math.abs(normalizedIndex) * 0.1; // Slight arc

    const rotZ = -(startAngle - index * maxAngle) * (Math.PI / 180);

    return { x, y, z, rotZ };
  }, [index, total]);

  const { position, rotation, scale } = useSpring({
    position: hasDealt
      ? [fanConfig.x, fanConfig.y + (isSelected ? 0.3 : (isHovered && isMyTurn && canPlay ? 0.15 : 0)), fanConfig.z]
      : [0, 2, -6], // Start from deck
    rotation: hasDealt
      ? [-Math.PI / 2, 0, fanConfig.rotZ] // Flat, facing up
      : [-Math.PI / 2, 0, 0],
    scale: isSelected ? 1.05 : 1,
    config: hasDealt ? config.gentle : { mass: 1, tension: 100, friction: 14 },
    delay: hasDealt ? 0 : dealDelay,
  });

  return (
    <animated.group
      position={position as unknown as THREE.Vector3}
      rotation={rotation as unknown as THREE.Euler}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        // Always forward the click - let GameBoard3D check turn status with fresh state
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setIsHovered(true);
        if (isMyTurn && canPlay) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setIsHovered(false);
        document.body.style.cursor = 'default';
      }}
    >
      <Card3D
        card={card}
        faceDown={!hasDealt}
        selected={isSelected}
        hoverable={isMyTurn && canPlay}
      />
    </animated.group>
  );
}

export function Hand3D({
  cards,
  selectedCardId,
  onCardClick,
  canPlayCard,
  isMyTurn = false,
  isDealing = false,
}: Hand3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [dealing, setDealing] = useState(isDealing);
  const prevCardCount = useRef(cards.length);
  const lastClickTime = useRef(0);
  const { viewport } = useThree();

  // Debounced click handler to prevent rapid double-clicks
  const handleCardClick = useCallback((card: CardType) => {
    const now = Date.now();
    if (now - lastClickTime.current < CLICK_DEBOUNCE_MS) {
      console.log('[Hand3D] Click debounced - too soon after last click');
      return;
    }
    lastClickTime.current = now;
    onCardClick?.(card);
  }, [onCardClick]);

  // Responsive scale
  const handScale = useMemo(() => {
    const baseScale = Math.min(viewport.width / 10, 0.4);
    const cardScale = Math.max(0.65, 1 - (cards.length - 5) * 0.04);
    return baseScale * cardScale;
  }, [viewport.width, cards.length]);

  useEffect(() => {
    if (cards.length > prevCardCount.current) {
      setDealing(true);
      const timer = setTimeout(() => setDealing(false), cards.length * 120 + 400);
      return () => clearTimeout(timer);
    }
    prevCardCount.current = cards.length;
  }, [cards.length]);

  useEffect(() => {
    if (isDealing) {
      setDealing(true);
      const timer = setTimeout(() => setDealing(false), cards.length * 120 + 400);
      return () => clearTimeout(timer);
    }
  }, [isDealing, cards.length]);

  const cardData = useMemo(() => {
    return cards.map((card, index) => ({
      card,
      isSelected: card.id === selectedCardId,
      canPlay: canPlayCard ? canPlayCard(card) : true,
      dealDelay: index * 120,
    }));
  }, [cards, selectedCardId, canPlayCard]);

  return (
    <group
      ref={groupRef}
      position={[0, 0, 3.5]} // Closer to table center so cards are fully visible
      scale={[handScale, handScale, handScale]}
    >
      {cardData.map(({ card, isSelected, canPlay, dealDelay }, index) => (
        <HandCard
          key={card.id}
          card={card}
          index={index}
          total={cards.length}
          isSelected={isSelected}
          canPlay={canPlay}
          isMyTurn={isMyTurn}
          isDealing={dealing}
          dealDelay={dealDelay}
          onClick={() => handleCardClick(card)}
        />
      ))}
    </group>
  );
}
