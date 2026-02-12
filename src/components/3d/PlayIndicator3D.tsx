'use client';

import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Card as CardType, Suit, SUIT_SYMBOLS, SUIT_COLORS, TURN_TIME_LIMIT } from '@/lib/types';

interface PlayIndicator3DProps {
  topCard?: CardType;
  activeSuit: Suit | null;
  direction: 1 | -1;
  isMyTurn: boolean;
  turnStartTime?: number;
  turnDuration?: number;
}

export function PlayIndicator3D({
  topCard,
  activeSuit,
  direction,
  isMyTurn,
  turnStartTime = 0,
  turnDuration = TURN_TIME_LIMIT,
}: PlayIndicator3DProps) {
  const arrowRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  // Timer state
  const [progress, setProgress] = useState(100);
  const [isUrgent, setIsUrgent] = useState(false);

  // Update timer progress
  useEffect(() => {
    if (!turnStartTime || turnStartTime === 0) {
      setProgress(100);
      setIsUrgent(false);
      return;
    }

    const updateTimer = () => {
      const elapsed = Date.now() - turnStartTime;
      const remaining = Math.max(0, turnDuration - elapsed);
      const newProgress = (remaining / turnDuration) * 100;
      setProgress(newProgress);
      setIsUrgent(remaining <= 5000); // Last 5 seconds
    };

    updateTimer();
    const interval = setInterval(updateTimer, 100);
    return () => clearInterval(interval);
  }, [turnStartTime, turnDuration]);

  // Animate direction arrow rotation
  useFrame((state) => {
    if (arrowRef.current) {
      // Subtle pulse animation - faster when urgent
      const pulseSpeed = isUrgent ? 6 : 3;
      const pulse = Math.sin(state.clock.elapsedTime * pulseSpeed) * 0.05;
      arrowRef.current.scale.setScalar(1 + pulse);
    }
    if (glowRef.current && activeSuit) {
      // Glow pulse when Jack suit is active
      const opacity = 0.15 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
    }
  });

  // Calculate arc length based on progress (full circle = 1.6π, scales down with time)
  const arcLength = Math.PI * 1.6 * (progress / 100);

  // Ring color based on time
  const ringColor = isUrgent ? '#ef4444' : (isMyTurn ? '#22c55e' : '#374151');

  // Determine what suit/rank to display
  const displaySuit = activeSuit || topCard?.suit;
  const displayRank = topCard?.rank;
  const suitSymbol = displaySuit ? SUIT_SYMBOLS[displaySuit] : '';
  const suitColor = displaySuit ? SUIT_COLORS[displaySuit].primary : '#888';
  const isRed = displaySuit === 'hearts' || displaySuit === 'diamonds';

  return (
    <group position={[0, 0.5, 0]}>
      {/* Background plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
        <circleGeometry args={[1.5, 32]} />
        <meshStandardMaterial
          color="#0d1117"
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Direction indicator ring - also serves as timer */}
      <group ref={arrowRef} position={[0, -0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* Background ring (shows full potential) */}
        <mesh rotation={[0, 0, direction === 1 ? 0 : Math.PI]}>
          <ringGeometry args={[1.1, 1.3, 32, 1, 0, Math.PI * 1.6]} />
          <meshStandardMaterial
            color="#1f2937"
            transparent
            opacity={0.3}
          />
        </mesh>
        {/* Timer arc - shrinks as time runs out */}
        <mesh ref={ringRef} rotation={[0, 0, direction === 1 ? 0 : Math.PI]}>
          <ringGeometry args={[1.1, 1.3, 32, 1, 0, arcLength]} />
          <meshStandardMaterial
            color={ringColor}
            transparent
            opacity={0.8}
          />
        </mesh>
        {/* Arrow head - positioned at end of arc */}
        <mesh
          position={[
            1.2 * Math.cos(direction === 1 ? arcLength * 0.5 : Math.PI + arcLength * 0.5),
            1.2 * Math.sin(direction === 1 ? arcLength * 0.5 : Math.PI + arcLength * 0.5),
            0.02
          ]}
          rotation={[0, 0, direction === 1 ? arcLength * 0.5 - Math.PI * 0.5 : Math.PI + arcLength * 0.5 + Math.PI * 0.5]}
        >
          <coneGeometry args={[0.2, 0.4, 3]} />
          <meshStandardMaterial color={ringColor} />
        </mesh>
      </group>

      {/* Suit/Rank indicator - HTML overlay for iOS compatibility */}
      <Html
        position={[0, 0, 0]}
        center
        distanceFactor={12}
        transform
        style={{ pointerEvents: 'none' }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            textAlign: 'center',
          }}
        >
          {/* Active suit indicator */}
          <span
            style={{
              fontSize: activeSuit ? '56px' : '40px',
              color: suitColor,
              textShadow: activeSuit ? `0 0 30px ${suitColor}, 0 0 60px ${suitColor}` : 'none',
              transition: 'all 0.3s ease',
              filter: activeSuit ? 'drop-shadow(0 0 10px currentColor)' : 'none',
            }}
          >
            {suitSymbol}
          </span>

          {/* "or rank" indicator (when no active suit from Jack) */}
          {!activeSuit && displayRank && (
            <span
              style={{
                fontSize: '12px',
                color: '#9ca3af',
                marginTop: '-8px',
              }}
            >
              or <span style={{ fontWeight: 'bold', color: isRed ? '#ef4444' : '#e5e7eb' }}>{displayRank}</span>
            </span>
          )}

          {/* Direction label */}
          <span
            style={{
              fontSize: '10px',
              color: isMyTurn ? '#a78bfa' : '#6b7280',
              fontWeight: 500,
              marginTop: '4px',
              letterSpacing: '0.5px',
            }}
          >
            {direction === 1 ? 'CW >' : '< CCW'}
          </span>
        </div>
      </Html>

      {/* Glow effect when Jack suit is active */}
      {activeSuit && (
        <mesh ref={glowRef} position={[0, -0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.6, 32]} />
          <meshBasicMaterial
            color={suitColor}
            transparent
            opacity={0.2}
          />
        </mesh>
      )}
    </group>
  );
}
