'use client';

import { Suspense, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Preload } from '@react-three/drei';
import {
  WelcomeScene,
  MatchingScene,
  PenaltyScene,
  SkipScene,
  WildJackScene,
  AceScene,
  ReadyScene,
} from './OnboardingScene';

type SceneId = 'welcome' | 'basics' | 'two' | 'eight' | 'jack' | 'aces' | 'lastcard' | 'ready';

interface OnboardingCanvasProps {
  currentScene: SceneId;
  onReady?: () => void;
}

// Component to detect when scene is ready
function ReadyDetector({ onReady }: { onReady?: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    // Wait a frame for everything to render, then signal ready
    const timer = setTimeout(() => {
      onReady?.();
    }, 100);
    return () => clearTimeout(timer);
  }, [gl, onReady]);

  return null;
}

// Map scene IDs to components
const SCENES: Record<SceneId, React.ComponentType | null> = {
  welcome: WelcomeScene,
  basics: MatchingScene,
  two: PenaltyScene,
  eight: SkipScene,
  jack: WildJackScene,
  aces: AceScene,
  lastcard: null, // 2D only
  ready: ReadyScene,
};

// Wrapper that controls visibility of each scene
function SceneGroup({
  Scene,
  visible,
}: {
  Scene: React.ComponentType | null;
  visible: boolean;
}) {
  if (!Scene) return null;

  return (
    <group visible={visible}>
      <Scene />
    </group>
  );
}

export function OnboardingCanvas({ currentScene, onReady }: OnboardingCanvasProps) {
  return (
    <div className="w-full h-[200px] relative">
      <Canvas
        camera={{
          position: [0, 2, 8],
          fov: 45,
          near: 0.1,
          far: 100,
        }}
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[0, 10, 5]} intensity={1} castShadow />
          <pointLight position={[-5, 5, 5]} intensity={0.3} color="#8b5cf6" />
          <pointLight position={[5, 5, 5]} intensity={0.3} color="#ef4444" />

          <Environment preset="night" />

          {/* Render ALL scenes but only show the current one */}
          {(Object.keys(SCENES) as SceneId[]).map((sceneId) => (
            <SceneGroup
              key={sceneId}
              Scene={SCENES[sceneId]}
              visible={sceneId === currentScene}
            />
          ))}

          {/* Detect when ready */}
          <ReadyDetector onReady={onReady} />

          {/* Preload all assets */}
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
