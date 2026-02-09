'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import { RoundedBox, Text, Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { SUIT_SYMBOLS, SUIT_COLORS } from '@/lib/types';

const CARD_WIDTH = 2.5;
const CARD_HEIGHT = 3.5;
const CARD_DEPTH = 0.05;

// iOS-compatible suit symbol using HTML overlay
function SuitSymbol({
  symbol,
  color,
  fontSize,
  position = [0, 0, 0],
}: {
  symbol: string;
  color: string;
  fontSize: string;
  position?: [number, number, number];
}) {
  return (
    <Html position={position} center distanceFactor={10} transform style={{ pointerEvents: 'none' }}>
      <span style={{
        color,
        fontSize,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        lineHeight: 1,
      }}>
        {symbol}
      </span>
    </Html>
  );
}

// Simple 3D card for onboarding
function OnboardingCard({
  rank,
  suit,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  faceDown = false,
  scale = 1,
}: {
  rank: string;
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  position?: [number, number, number];
  rotation?: [number, number, number];
  faceDown?: boolean;
  scale?: number;
}) {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const color = isRed ? SUIT_COLORS.hearts.primary : '#171717';
  const symbol = SUIT_SYMBOLS[suit];
  const flipRotation = faceDown ? Math.PI : 0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group rotation={[0, flipRotation, 0]}>
        <RoundedBox
          args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]}
          radius={0.15}
          smoothness={4}
          castShadow
        >
          <meshStandardMaterial color="#f5f5f5" roughness={0.3} />
        </RoundedBox>

        {/* Front face */}
        <group position={[0, 0, CARD_DEPTH / 2 + 0.01]}>
          {/* Center symbol - HTML for iOS */}
          <SuitSymbol symbol={symbol} color={color} fontSize="72px" position={[0, 0, 0.01]} />
          {/* Rank top-left */}
          <Text
            position={[-0.8, 1.2, 0]}
            fontSize={0.5}
            color={color}
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
          >
            {rank}
          </Text>
          {/* Suit top-left - HTML for iOS */}
          <SuitSymbol symbol={symbol} color={color} fontSize="24px" position={[-0.8, 0.7, 0.01]} />
        </group>

        {/* Back face */}
        <group position={[0, 0, -CARD_DEPTH / 2 - 0.01]} rotation={[0, Math.PI, 0]}>
          <mesh>
            <planeGeometry args={[CARD_WIDTH - 0.2, CARD_HEIGHT - 0.2]} />
            <meshStandardMaterial color="#1e1b4b" />
          </mesh>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.5}
            color="#8b5cf6"
            anchorX="center"
            anchorY="middle"
          >
            LC
          </Text>
        </group>
      </group>
    </group>
  );
}

// Welcome scene - cards fanning out
export function WelcomeScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  const cards = [
    { rank: '6', suit: 'hearts' as const, x: -2, rot: -0.3 },
    { rank: 'K', suit: 'spades' as const, x: -1, rot: -0.15 },
    { rank: '8', suit: 'clubs' as const, x: 0, rot: 0 },
    { rank: 'J', suit: 'diamonds' as const, x: 1, rot: 0.15 },
    { rank: 'A', suit: 'spades' as const, x: 2, rot: 0.3 },
  ];

  return (
    <group ref={groupRef}>
      {cards.map((card, i) => (
        <Float key={i} speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
          <OnboardingCard
            rank={card.rank}
            suit={card.suit}
            position={[card.x * 1.2, 0, -i * 0.1]}
            rotation={[-0.2, card.rot, 0]}
            scale={0.8}
          />
        </Float>
      ))}
    </group>
  );
}

// Matching scene - shows a card and valid matches
export function MatchingScene() {
  const { cardY } = useSpring({
    from: { cardY: -2 },
    to: { cardY: 0 },
    config: { tension: 100, friction: 15 },
  });

  return (
    <group>
      {/* Center card */}
      <animated.group position-y={cardY}>
        <OnboardingCard rank="6" suit="hearts" position={[0, 1, 0]} scale={0.7} />
      </animated.group>

      {/* Matching options */}
      <Float speed={3} floatIntensity={0.2}>
        <OnboardingCard rank="6" suit="diamonds" position={[-1.5, -1.2, 0]} rotation={[0, 0, -0.1]} scale={0.5} />
      </Float>
      <Float speed={3} floatIntensity={0.2} floatingRange={[-0.1, 0.1]}>
        <OnboardingCard rank="K" suit="hearts" position={[1.5, -1.2, 0]} rotation={[0, 0, 0.1]} scale={0.5} />
      </Float>
    </group>
  );
}

// Penalty 2 scene
export function PenaltyScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const shake = Math.sin(state.clock.elapsedTime * 20) * 0.02;
      groupRef.current.position.x = shake;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} floatIntensity={0.3}>
        <OnboardingCard rank="2" suit="spades" position={[-0.8, 0, 0]} rotation={[0, -0.2, -0.1]} scale={0.7} />
      </Float>
      <Float speed={2} floatIntensity={0.3}>
        <OnboardingCard rank="2" suit="hearts" position={[0.8, 0, 0]} rotation={[0, 0.2, 0.1]} scale={0.7} />
      </Float>

      {/* Penalty indicator */}
      <mesh position={[0, -1.5, 0]}>
        <planeGeometry args={[2.5, 0.8]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
      </mesh>
      <Text position={[0, -1.5, 0.1]} fontSize={0.4} color="white" anchorX="center" anchorY="middle">
        +4 CARDS!
      </Text>
    </group>
  );
}

// Skip 8 scene
export function SkipScene() {
  const arrowRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (arrowRef.current) {
      arrowRef.current.rotation.z = state.clock.elapsedTime * 2;
    }
  });

  return (
    <group>
      <Float speed={2} floatIntensity={0.4}>
        <OnboardingCard rank="8" suit="clubs" position={[0, 0.5, 0]} scale={0.8} />
      </Float>

      {/* Rotating skip arrow */}
      <group ref={arrowRef} position={[0, -1.2, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.3, 0.6, 3]} />
          <meshStandardMaterial color="#10b981" />
        </mesh>
      </group>

      <Text position={[0, -2, 0]} fontSize={0.3} color="#10b981" anchorX="center" anchorY="middle">
        SKIP!
      </Text>
    </group>
  );
}

// Wild Jack scene
export function WildJackScene() {
  const { rotation } = useSpring({
    from: { rotation: 0 },
    to: { rotation: Math.PI * 2 },
    loop: true,
    config: { duration: 3000 },
  });

  return (
    <group>
      <animated.group rotation-y={rotation}>
        <Float speed={1} floatIntensity={0.5}>
          <OnboardingCard rank="J" suit="diamonds" position={[0, 0.5, 0]} scale={0.8} />
        </Float>
      </animated.group>

      {/* Suit options orbiting - HTML for iOS */}
      {(['hearts', 'diamonds', 'clubs', 'spades'] as const).map((suit, i) => {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 2;
        const z = Math.sin(angle) * 2;
        return (
          <SuitSymbol
            key={suit}
            symbol={SUIT_SYMBOLS[suit]}
            color={SUIT_COLORS[suit].primary}
            fontSize="48px"
            position={[x, -1, z]}
          />
        );
      })}
    </group>
  );
}

// Ace scene
export function AceScene() {
  const rotateRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (rotateRef.current) {
      rotateRef.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.5;
    }
  });

  return (
    <group>
      {/* Ace of Spades - penalty */}
      <Float speed={2} floatIntensity={0.3}>
        <OnboardingCard rank="A" suit="spades" position={[-1.2, 0, 0]} scale={0.6} />
      </Float>
      <Text position={[-1.2, -1.5, 0]} fontSize={0.25} color="#ef4444" anchorX="center" anchorY="middle">
        +5 CARDS!
      </Text>

      {/* Ace of Hearts - reverse */}
      <group ref={rotateRef} position={[1.2, 0, 0]}>
        <Float speed={2} floatIntensity={0.3}>
          <OnboardingCard rank="A" suit="hearts" scale={0.6} />
        </Float>
      </group>
      <Text position={[1.2, -1.5, 0]} fontSize={0.25} color="#ef4444" anchorX="center" anchorY="middle">
        REVERSE!
      </Text>
    </group>
  );
}

// Trophy/ready scene
export function ReadyScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  // Cards exploding outward
  const cards = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const suits = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
      const ranks = ['A', 'K', 'Q', 'J', '10', '9', '8', '7'];
      return {
        suit: suits[i % 4],
        rank: ranks[i],
        x: Math.cos(angle) * 2.5,
        z: Math.sin(angle) * 2.5,
        rotY: angle,
      };
    });
  }, []);

  return (
    <group ref={groupRef}>
      {cards.map((card, i) => (
        <OnboardingCard
          key={i}
          rank={card.rank}
          suit={card.suit}
          position={[card.x, 0, card.z]}
          rotation={[0, card.rotY + Math.PI, 0]}
          scale={0.4}
        />
      ))}
    </group>
  );
}
