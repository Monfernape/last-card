'use client';

import { useRef, useEffect, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useSpring } from '@react-spring/three';
import * as THREE from 'three';

type CameraState = 'default' | 'myTurn' | 'cardPlayed' | 'penalty' | 'gameOver' | 'dealing';

interface CameraRigProps {
  state?: CameraState;
  isMyTurn?: boolean;
  shake?: boolean;
  focusCenter?: boolean; // Briefly focus on center (card played)
  penaltyIntensity?: number; // 0-1 for penalty shake intensity
}

// Camera positions - top-down view showing table center and hand
// Layout: Players (top UI) → Deck/Discard (center) → Hand (bottom)
const CAMERA_POSITIONS: Record<CameraState, {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = {
  default: {
    position: [0, 7, 4.5],
    lookAt: [0, 0, 1.5],
    fov: 55,
  },
  myTurn: {
    position: [0, 6.5, 4],
    lookAt: [0, 0, 1.8],
    fov: 58,
  },
  cardPlayed: {
    position: [0, 6, 3.5],
    lookAt: [0, 0, 0.5],
    fov: 52,
  },
  penalty: {
    position: [0, 7, 4.5],
    lookAt: [0, 0, 1.5],
    fov: 55,
  },
  gameOver: {
    position: [0, 9, 5],
    lookAt: [0, 0, 0],
    fov: 45,
  },
  dealing: {
    position: [0, 8, 5],
    lookAt: [0, 0, 1.2],
    fov: 55,
  },
};

// Spring configs for different transitions
const SPRING_CONFIGS = {
  default: { mass: 1, tension: 80, friction: 20 },
  snappy: { mass: 0.5, tension: 200, friction: 15 },
  smooth: { mass: 1.5, tension: 60, friction: 25 },
  dramatic: { mass: 2, tension: 40, friction: 30 },
};

export function CameraRig({
  state = 'default',
  isMyTurn = false,
  shake = false,
  focusCenter = false,
  penaltyIntensity = 0,
}: CameraRigProps) {
  const { camera } = useThree();
  const shakeRef = useRef({ x: 0, y: 0, z: 0 });
  const shakeIntensityRef = useRef(0);
  const impulseRef = useRef({ x: 0, y: 0, z: 0 });
  const [activeState, setActiveState] = useState<CameraState>(state);

  // Handle state changes with timing
  useEffect(() => {
    if (focusCenter) {
      setActiveState('cardPlayed');
      // Return to previous state after focus
      const timer = setTimeout(() => {
        setActiveState(isMyTurn ? 'myTurn' : 'default');
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setActiveState(isMyTurn ? 'myTurn' : state);
    }
  }, [state, isMyTurn, focusCenter]);

  // Get camera config for current state
  const { position, lookAt, fov } = CAMERA_POSITIONS[activeState];

  // Determine spring config based on transition type
  const getSpringConfig = () => {
    if (activeState === 'cardPlayed') return SPRING_CONFIGS.snappy;
    if (activeState === 'gameOver') return SPRING_CONFIGS.dramatic;
    if (activeState === 'penalty') return SPRING_CONFIGS.smooth;
    return SPRING_CONFIGS.default;
  };

  // Spring animation for smooth camera movement
  const springs = useSpring({
    posX: position[0],
    posY: position[1],
    posZ: position[2],
    lookX: lookAt[0],
    lookY: lookAt[1],
    lookZ: lookAt[2],
    fov: fov || 50,
    config: getSpringConfig(),
  });

  // Trigger shake effect
  useEffect(() => {
    if (shake) {
      shakeIntensityRef.current = 0.4;
    }
  }, [shake]);

  // Enhanced penalty shake
  useEffect(() => {
    if (penaltyIntensity > 0) {
      shakeIntensityRef.current = Math.max(shakeIntensityRef.current, penaltyIntensity * 0.5);
    }
  }, [penaltyIntensity]);

  // Camera impulse for dramatic moments
  const addImpulse = (x: number, y: number, z: number) => {
    impulseRef.current.x += x;
    impulseRef.current.y += y;
    impulseRef.current.z += z;
  };

  // Update camera every frame
  useFrame((frameState, delta) => {
    // Decay shake with rumble variation
    if (shakeIntensityRef.current > 0.01) {
      shakeIntensityRef.current *= 0.92;
      const intensity = shakeIntensityRef.current;
      // Add some low-frequency rumble
      const rumble = Math.sin(frameState.clock.elapsedTime * 30) * 0.3;
      shakeRef.current.x = (Math.random() - 0.5) * intensity * (1 + rumble);
      shakeRef.current.y = (Math.random() - 0.5) * intensity * (1 + rumble);
      shakeRef.current.z = (Math.random() - 0.5) * intensity * 0.2;
    } else {
      shakeRef.current.x = 0;
      shakeRef.current.y = 0;
      shakeRef.current.z = 0;
      shakeIntensityRef.current = 0;
    }

    // Decay impulse
    impulseRef.current.x *= 0.95;
    impulseRef.current.y *= 0.95;
    impulseRef.current.z *= 0.95;

    // Get spring values
    const px = springs.posX.get();
    const py = springs.posY.get();
    const pz = springs.posZ.get();
    const lx = springs.lookX.get();
    const ly = springs.lookY.get();
    const lz = springs.lookZ.get();
    const currentFov = springs.fov.get();

    // Apply position with shake and impulse
    camera.position.set(
      px + shakeRef.current.x + impulseRef.current.x,
      py + shakeRef.current.y + impulseRef.current.y,
      pz + shakeRef.current.z + impulseRef.current.z
    );

    // Look at target
    camera.lookAt(lx, ly, lz);

    // Subtle breathing effect (reduced when shaking)
    const breatheAmount = shakeIntensityRef.current > 0.01 ? 0.02 : 0.08;
    const breathe = Math.sin(frameState.clock.elapsedTime * 0.5) * breatheAmount;
    camera.position.y += breathe;

    // Subtle sway effect
    const sway = Math.sin(frameState.clock.elapsedTime * 0.3) * 0.05;
    camera.position.x += sway;

    // Update FOV (if camera supports it)
    if ('fov' in camera && camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, currentFov, 0.1);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

// Hook for triggering camera effects from outside
export function useCameraEffects() {
  const [shake, setShake] = useState(false);
  const [focusCenter, setFocusCenter] = useState(false);
  const [penaltyIntensity, setPenaltyIntensity] = useState(0);

  const triggerShake = (intensity = 1) => {
    setShake(true);
    setTimeout(() => setShake(false), 100);
  };

  const triggerFocusCenter = () => {
    setFocusCenter(true);
    setTimeout(() => setFocusCenter(false), 100);
  };

  const triggerPenaltyShake = (cardCount: number) => {
    // Intensity based on penalty amount (2 cards = low, 8+ cards = high)
    const intensity = Math.min(1, cardCount / 8);
    setPenaltyIntensity(intensity);
    setTimeout(() => setPenaltyIntensity(0), 100);
  };

  return {
    shake,
    focusCenter,
    penaltyIntensity,
    triggerShake,
    triggerFocusCenter,
    triggerPenaltyShake,
  };
}
