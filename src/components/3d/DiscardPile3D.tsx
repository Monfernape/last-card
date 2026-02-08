'use client';

import { useMemo } from 'react';
import { useSpring, animated } from '@react-spring/three';
import { Card3D, CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH } from './Card3D';
import { Card as CardType } from '@/lib/types';

interface DiscardPile3DProps {
  cards: CardType[];
  position?: [number, number, number];
  activeSuit?: string | null;
}

export function DiscardPile3D({
  cards,
  position = [0, 0, 0],
  activeSuit,
}: DiscardPile3DProps) {
  // Only show the last few cards
  const visibleCards = useMemo(() => {
    return cards.slice(-3);
  }, [cards]);

  // Card positions with slight random scatter
  const cardConfigs = useMemo(() => {
    return visibleCards.map((card, index) => {
      const seed = card.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      const randomRotation = ((seed % 16) - 8) * (Math.PI / 180);
      const randomX = ((seed % 8) - 4) * 0.015;
      const randomY = (((seed * 3) % 8) - 4) * 0.015;

      return {
        card,
        position: [randomX, randomY, index * (CARD_DEPTH + 0.005)] as [number, number, number],
        rotation: randomRotation,
      };
    });
  }, [visibleCards]);

  // Glow color based on active suit
  const glowColor = useMemo(() => {
    switch (activeSuit) {
      case 'hearts': return '#ef4444';
      case 'diamonds': return '#f97316';
      case 'clubs': return '#10b981';
      case 'spades': return '#8b5cf6';
      default: return '#4c1d95';
    }
  }, [activeSuit]);

  const { glowOpacity } = useSpring({
    glowOpacity: activeSuit ? 0.3 : 0.08,
    config: { duration: 300 },
  });

  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Subtle glow under cards */}
      <animated.mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[Math.max(CARD_WIDTH, CARD_HEIGHT) * 0.6, 32]} />
        <animated.meshBasicMaterial
          color={glowColor}
          transparent
          opacity={glowOpacity}
        />
      </animated.mesh>

      {/* Cards */}
      {cardConfigs.map(({ card, position: cardPos, rotation }) => (
        <group key={card.id} position={cardPos} rotation={[0, 0, rotation]}>
          <Card3D
            card={card}
            rotation={[0, 0, 0]}
            faceDown={false}
          />
        </group>
      ))}
    </group>
  );
}
