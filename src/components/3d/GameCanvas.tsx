'use client';

import { ReactNode, Suspense, Component, ErrorInfo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Preload } from '@react-three/drei';

interface GameCanvasProps {
  children: ReactNode;
}

// Error boundary for 3D scene
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class Canvas3DErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('3D Scene Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-4">
            <p className="text-danger mb-2">3D scene failed to load</p>
            <p className="text-sm text-foreground/60">{this.state.error?.message}</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function Lights() {
  return (
    <>
      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.5} />

      {/* Main directional light from above */}
      <directionalLight
        position={[0, 10, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Soft fill light from below */}
      <directionalLight
        position={[0, -5, 0]}
        intensity={0.3}
        color="#8b5cf6"
      />

      {/* Rim lights for card edges */}
      <pointLight position={[-10, 5, -10]} intensity={0.4} color="#ef4444" />
      <pointLight position={[10, 5, -10]} intensity={0.4} color="#3b82f6" />
    </>
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#4c1d95" />
    </mesh>
  );
}

export function GameCanvas({ children }: GameCanvasProps) {
  return (
    <Canvas3DErrorBoundary>
      <div className="absolute inset-0 bg-gradient-to-b from-background to-[#0d0d1a]">
        <Canvas
          camera={{
            position: [0, 8, 12],
            fov: 50,
            near: 0.1,
            far: 100,
          }}
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.setClearColor('#0a0a0a');
          }}
        >
          <Suspense fallback={<LoadingFallback />}>
            {/* Background color for scene */}
            <color attach="background" args={['#0a0a0a']} />

            <Lights />

            {children}

            <Preload all />
          </Suspense>
        </Canvas>
      </div>
    </Canvas3DErrorBoundary>
  );
}
