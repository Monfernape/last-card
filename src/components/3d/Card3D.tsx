'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import { RoundedBox, Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Card as CardType, SUIT_SYMBOLS, SUIT_COLORS } from '@/lib/types';

// Card dimensions (poker card ratio ~2.5:3.5)
const CARD_WIDTH = 2.5;
const CARD_HEIGHT = 3.5;
const CARD_DEPTH = 0.05;
const CARD_RADIUS = 0.15;

interface Card3DProps {
  card: CardType;
  position?: [number, number, number];
  rotation?: [number, number, number];
  faceDown?: boolean;
  selected?: boolean;
  hoverable?: boolean;
  onClick?: () => void;
  animate?: {
    position?: [number, number, number];
    rotation?: [number, number, number];
  };
}

// Card back pattern component
function CardBack() {
  return (
    <group>
      {/* Main back color */}
      <mesh position={[0, 0, -CARD_DEPTH / 2 - 0.001]}>
        <planeGeometry args={[CARD_WIDTH - 0.2, CARD_HEIGHT - 0.2]} />
        <meshStandardMaterial color="#1e1b4b" />
      </mesh>

      {/* Decorative border */}
      <mesh position={[0, 0, -CARD_DEPTH / 2 - 0.002]}>
        <ringGeometry args={[0.8, 1, 32]} />
        <meshStandardMaterial color="#4c1d95" transparent opacity={0.5} />
      </mesh>

      {/* Center logo */}
      <Text
        position={[0, 0, -CARD_DEPTH / 2 - 0.003]}
        fontSize={0.4}
        color="#8b5cf6"
        anchorX="center"
        anchorY="middle"
      >
        LC
      </Text>
    </group>
  );
}

// Card front with rank and suit
function CardFront({ card }: { card: CardType }) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const color = isRed ? SUIT_COLORS.hearts.primary : '#171717';
  const symbol = SUIT_SYMBOLS[card.suit];

  return (
    <group>
      {/* White card face */}
      <mesh position={[0, 0, CARD_DEPTH / 2 + 0.001]}>
        <planeGeometry args={[CARD_WIDTH - 0.1, CARD_HEIGHT - 0.1]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Top-left rank */}
      <Text
        position={[-CARD_WIDTH / 2 + 0.4, CARD_HEIGHT / 2 - 0.5, CARD_DEPTH / 2 + 0.002]}
        fontSize={0.5}
        color={color}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {card.rank}
      </Text>

      {/* Top-left suit */}
      <Text
        position={[-CARD_WIDTH / 2 + 0.4, CARD_HEIGHT / 2 - 0.95, CARD_DEPTH / 2 + 0.002]}
        fontSize={0.4}
        color={color}
        anchorX="center"
        anchorY="middle"
      >
        {symbol}
      </Text>

      {/* Center suit (large) */}
      <Text
        position={[0, 0, CARD_DEPTH / 2 + 0.002]}
        fontSize={1.2}
        color={color}
        anchorX="center"
        anchorY="middle"
      >
        {symbol}
      </Text>

      {/* Bottom-right rank (rotated) */}
      <group position={[CARD_WIDTH / 2 - 0.4, -CARD_HEIGHT / 2 + 0.5, CARD_DEPTH / 2 + 0.002]} rotation={[0, 0, Math.PI]}>
        <Text
          fontSize={0.5}
          color={color}
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          {card.rank}
        </Text>
      </group>

      {/* Bottom-right suit (rotated) */}
      <group position={[CARD_WIDTH / 2 - 0.4, -CARD_HEIGHT / 2 + 0.95, CARD_DEPTH / 2 + 0.002]} rotation={[0, 0, Math.PI]}>
        <Text
          fontSize={0.4}
          color={color}
          anchorX="center"
          anchorY="middle"
        >
          {symbol}
        </Text>
      </group>
    </group>
  );
}

export function Card3D({
  card,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  faceDown = false,
  selected = false,
  hoverable = false,
  onClick,
  animate,
}: Card3DProps) {
  const meshRef = useRef<THREE.Group>(null);

  // Animation springs
  const { pos, rot, scale } = useSpring({
    pos: animate?.position || position,
    rot: animate?.rotation || rotation,
    scale: selected ? 1.05 : 1,
    config: { mass: 1, tension: 200, friction: 20 },
  });

  // Hover effect
  const handlePointerOver = () => {
    if (hoverable && meshRef.current) {
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
  };

  // Flip rotation for face down
  const flipRotation = faceDown ? Math.PI : 0;

  return (
    <animated.group
      ref={meshRef}
      position={pos as unknown as THREE.Vector3}
      rotation={rot as unknown as THREE.Euler}
      scale={scale}
      onClick={onClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Rotate around Y axis for flip */}
      <group rotation={[0, flipRotation, 0]}>
        {/* Card body */}
        <RoundedBox
          args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]}
          radius={CARD_RADIUS}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#f5f5f5"
            roughness={0.3}
            metalness={0.1}
          />
        </RoundedBox>

        {/* Card front */}
        <CardFront card={card} />

        {/* Card back */}
        <CardBack />

        {/* Selected glow effect */}
        {selected && (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[CARD_WIDTH + 0.2, CARD_HEIGHT + 0.2, CARD_DEPTH + 0.1]} />
            <meshBasicMaterial
              color={SUIT_COLORS[card.suit].primary}
              transparent
              opacity={0.3}
            />
          </mesh>
        )}
      </group>
    </animated.group>
  );
}

// Simplified card for performance (opponents' cards)
export function Card3DSimple({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox
        args={[CARD_WIDTH * 0.8, CARD_HEIGHT * 0.8, CARD_DEPTH]}
        radius={CARD_RADIUS}
        smoothness={2}
      >
        <meshStandardMaterial color="#1e1b4b" roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

export { CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH };
