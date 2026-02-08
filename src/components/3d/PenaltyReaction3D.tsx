'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface Particle {
  id: number;
  emoji: string;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: number;
  rotationSpeed: number;
  scale: number;
  life: number;
  maxLife: number;
}

interface PenaltyReaction3DProps {
  active: boolean;
  intensity?: number; // 1-8 based on penalty amount
  targetPosition?: [number, number, number];
  onComplete?: () => void;
}

const SAD_EMOJIS = ['😢', '😭', '💀', '😩', '😵', '🫠'];
const LAUGH_EMOJIS = ['😂', '🤣', '😆', '🎉', '🔥', '💯', '👋'];
const MOCK_MESSAGES = ['LOL', 'RIP', 'GG', 'F', '💀', 'OOF'];

export function PenaltyReaction3D({
  active,
  intensity = 4,
  targetPosition = [0, 0, 0],
  onComplete,
}: PenaltyReaction3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdRef = useRef(0);
  const hasTriggered = useRef(false);

  // Generate particles when active becomes true
  useEffect(() => {
    console.log('[PenaltyReaction3D] Effect running, active:', active, 'hasTriggered:', hasTriggered.current, 'intensity:', intensity);

    if (active && !hasTriggered.current) {
      hasTriggered.current = true;
      console.log('[PenaltyReaction3D] Creating particles! Intensity:', intensity);
      const newParticles: Particle[] = [];
      const particleCount = Math.min(intensity * 3, 20);

      // Sad emojis falling on the target
      for (let i = 0; i < Math.ceil(particleCount / 2); i++) {
        const angle = (i / Math.ceil(particleCount / 2)) * Math.PI * 2;
        const radius = 1 + Math.random() * 0.5;
        newParticles.push({
          id: particleIdRef.current++,
          emoji: SAD_EMOJIS[Math.floor(Math.random() * SAD_EMOJIS.length)],
          position: new THREE.Vector3(
            targetPosition[0] + Math.cos(angle) * radius,
            targetPosition[1] + 2 + Math.random(),
            targetPosition[2] + Math.sin(angle) * radius
          ),
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            -1 - Math.random() * 0.5,
            (Math.random() - 0.5) * 0.5
          ),
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 2,
          scale: 0.3 + Math.random() * 0.2,
          life: 0,
          maxLife: 2 + Math.random(),
        });
      }

      // Laughing emojis from the sides (other players mocking)
      for (let i = 0; i < Math.ceil(particleCount / 2); i++) {
        const side = i % 2 === 0 ? -1 : 1;
        newParticles.push({
          id: particleIdRef.current++,
          emoji: LAUGH_EMOJIS[Math.floor(Math.random() * LAUGH_EMOJIS.length)],
          position: new THREE.Vector3(
            side * (2 + Math.random()),
            0.5 + Math.random() * 1.5,
            targetPosition[2] + (Math.random() - 0.5) * 2
          ),
          velocity: new THREE.Vector3(
            -side * 0.5 + (Math.random() - 0.5) * 0.3,
            0.8 + Math.random() * 0.5,
            (Math.random() - 0.5) * 0.3
          ),
          rotation: 0,
          rotationSpeed: (Math.random() - 0.5) * 3,
          scale: 0.35 + Math.random() * 0.15,
          life: 0,
          maxLife: 2.5 + Math.random() * 0.5,
        });
      }

      // Mock messages floating up
      for (let i = 0; i < 3; i++) {
        newParticles.push({
          id: particleIdRef.current++,
          emoji: MOCK_MESSAGES[Math.floor(Math.random() * MOCK_MESSAGES.length)],
          position: new THREE.Vector3(
            targetPosition[0] + (Math.random() - 0.5) * 2,
            targetPosition[1] + Math.random() * 0.5,
            targetPosition[2] + (Math.random() - 0.5)
          ),
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.2,
            0.5 + Math.random() * 0.3,
            0
          ),
          rotation: 0,
          rotationSpeed: 0,
          scale: 0.25,
          life: 0,
          maxLife: 2 + Math.random(),
        });
      }

      setParticles(newParticles);

      // Complete after all particles are done
      setTimeout(() => {
        onComplete?.();
        hasTriggered.current = false;
      }, 3500);
    }

    if (!active) {
      hasTriggered.current = false;
    }
  }, [active, intensity, targetPosition, onComplete]);

  // Animate particles
  useFrame((_, delta) => {
    setParticles((prev) => {
      const updated = prev
        .map((p) => {
          const newLife = p.life + delta;
          if (newLife >= p.maxLife) return null;

          // Apply gravity and damping to sad emojis
          const newVelocity = p.velocity.clone();
          if (p.emoji && SAD_EMOJIS.includes(p.emoji)) {
            newVelocity.y -= delta * 2; // gravity
          } else {
            newVelocity.y -= delta * 0.5; // lighter gravity for others
          }
          newVelocity.multiplyScalar(0.98); // damping

          return {
            ...p,
            position: p.position.clone().add(newVelocity.clone().multiplyScalar(delta * 60)),
            velocity: newVelocity,
            rotation: p.rotation + p.rotationSpeed * delta,
            life: newLife,
          };
        })
        .filter((p): p is Particle => p !== null);

      return updated;
    });
  });

  if (!active && particles.length === 0) return null;

  return (
    <group ref={groupRef}>
      {particles.map((particle) => {
        const progress = particle.life / particle.maxLife;
        const opacity = progress < 0.2 ? progress * 5 : progress > 0.7 ? (1 - progress) / 0.3 : 1;
        const scale = particle.scale * (1 + Math.sin(progress * Math.PI) * 0.3);

        return (
          <group
            key={particle.id}
            position={[particle.position.x, particle.position.y, particle.position.z]}
            rotation={[0, particle.rotation, 0]}
          >
            <Text
              fontSize={scale}
              anchorX="center"
              anchorY="middle"
              fillOpacity={opacity}
            >
              {particle.emoji}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
