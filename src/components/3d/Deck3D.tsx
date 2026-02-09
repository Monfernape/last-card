'use client';

import { useRef, useCallback } from 'react';
import { useSpring, animated } from '@react-spring/three';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH } from './Card3D';

// Debounce time to prevent double-clicks
const CLICK_DEBOUNCE_MS = 300;

interface Deck3DProps {
  cardCount: number;
  position?: [number, number, number];
  onClick?: () => void;
  isMyTurn?: boolean;
}

export function Deck3D({
  cardCount,
  position = [0, 0, 0],
  onClick,
  isMyTurn = false,
}: Deck3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lastClickTime = useRef(0);

  const handleClick = useCallback(() => {
    const now = Date.now();
    if (now - lastClickTime.current < CLICK_DEBOUNCE_MS) {
      console.log('[Deck3D] Click debounced - too soon after last click');
      return;
    }
    lastClickTime.current = now;
    onClick?.();
  }, [onClick]);

  const { scale, glowOpacity } = useSpring({
    scale: isMyTurn ? 1.03 : 1,
    glowOpacity: isMyTurn ? 0.25 : 0,
    config: { mass: 1, tension: 280, friction: 20 },
  });

  // Stack height based on card count
  const stackHeight = Math.min(cardCount, 30) * CARD_DEPTH;
  const visibleLayers = Math.min(cardCount, 4);

  return (
    <animated.group
      ref={groupRef}
      position={position}
      rotation={[-Math.PI / 2, 0, 0]} // Lie flat on table
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        handleClick();
      }}
      onPointerOver={() => {
        if (isMyTurn) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Stack of cards - offset slightly for 3D effect */}
      {[...Array(visibleLayers)].map((_, i) => (
        <group key={i} position={[i * 0.02, -i * 0.02, i * CARD_DEPTH]}>
          <RoundedBox
            args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]}
            radius={0.1}
            smoothness={2}
            castShadow
          >
            <meshStandardMaterial
              color="#2d2b55"
              roughness={0.4}
              metalness={0.2}
            />
          </RoundedBox>
        </group>
      ))}

      {/* Top card - card back design */}
      <group position={[0, 0, stackHeight]}>
        {/* Card body with brighter color */}
        <RoundedBox
          args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]}
          radius={0.1}
          smoothness={2}
          castShadow
        >
          <meshStandardMaterial
            color="#3730a3"
            roughness={0.3}
            metalness={0.25}
          />
        </RoundedBox>

        {/* Edge highlight for visibility */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[CARD_WIDTH + 0.05, CARD_HEIGHT + 0.05, CARD_DEPTH + 0.02]} />
          <meshStandardMaterial
            color="#6366f1"
            transparent
            opacity={0.3}
          />
        </mesh>

        {/* Card back pattern */}
        <group position={[0, 0, CARD_DEPTH / 2 + 0.01]}>
          {/* Border ring - brighter */}
          <mesh>
            <ringGeometry args={[Math.min(CARD_WIDTH, CARD_HEIGHT) * 0.35, Math.min(CARD_WIDTH, CARD_HEIGHT) * 0.4, 32]} />
            <meshStandardMaterial color="#7c3aed" emissive="#7c3aed" emissiveIntensity={0.2} />
          </mesh>

          {/* Center circle */}
          <mesh>
            <circleGeometry args={[0.3, 32]} />
            <meshStandardMaterial color="#4338ca" />
          </mesh>

          {/* Logo - brighter */}
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.25}
            color="#a78bfa"
            anchorX="center"
            anchorY="middle"
          >
            LC
          </Text>
        </group>
      </group>

      {/* Glow effect when it's player's turn */}
      {isMyTurn && (
        <animated.mesh position={[0, 0, stackHeight / 2]}>
          <boxGeometry args={[CARD_WIDTH + 0.2, CARD_HEIGHT + 0.2, stackHeight + 0.1]} />
          <animated.meshBasicMaterial
            color="#8b5cf6"
            transparent
            opacity={glowOpacity}
          />
        </animated.mesh>
      )}
    </animated.group>
  );
}
