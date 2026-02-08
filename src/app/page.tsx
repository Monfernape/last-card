'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Onboarding } from '@/components/screens/Onboarding';
import { Spade, Users, Sparkles, HelpCircle } from 'lucide-react';

type Screen = 'home' | 'create' | 'join';

const ONBOARDING_STORAGE_KEY = 'lastcard_onboarding_complete';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function Home() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>('home');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  // Check if this is a first-time visitor
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!hasSeenOnboarding) {
      setIsFirstVisit(true);
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    setShowOnboarding(false);
    setIsFirstVisit(false);
  };

  const handleShowTutorial = () => {
    setShowOnboarding(true);
  };

  const handleCreateRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    const code = generateRoomCode();
    sessionStorage.setItem('playerName', playerName.trim());
    router.push(`/room/${code}`);
  };

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!roomCode.trim() || roomCode.trim().length !== 6) {
      setError('Please enter a valid 6-character room code');
      return;
    }

    sessionStorage.setItem('playerName', playerName.trim());
    router.push(`/room/${roomCode.trim().toUpperCase()}`);
  };

  return (
    <>
      {/* Onboarding overlay */}
      <AnimatePresence>
        {showOnboarding && (
          <Onboarding onComplete={handleOnboardingComplete} />
        )}
      </AnimatePresence>

      <main className="min-h-dvh flex flex-col items-center justify-center p-6 bg-background safe-area-inset-bottom">
        {/* Animated background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-spades/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-hearts/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-8 max-w-sm w-full relative z-10"
            >
              {/* Logo */}
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="relative">
                  <Spade className="w-20 h-20 text-spades" />
                  <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-warning animate-pulse" />
                </div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-spades via-hearts to-diamonds bg-clip-text text-transparent font-heading">
                  Last Card
                </h1>
                <p className="text-foreground/60 text-center">
                  The ultimate card game with friends
                </p>
              </motion.div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3 w-full">
                <Button
                  size="lg"
                  fullWidth
                  onClick={() => setScreen('create')}
                  className="bg-gradient-to-r from-spades to-hearts"
                >
                  <Sparkles className="w-5 h-5" />
                  Create Room
                </Button>

                <Button
                  size="lg"
                  variant="secondary"
                  fullWidth
                  onClick={() => setScreen('join')}
                >
                  <Users className="w-5 h-5" />
                  Join Room
                </Button>

                <Button
                  size="lg"
                  variant="ghost"
                  fullWidth
                  onClick={handleShowTutorial}
                >
                  <HelpCircle className="w-5 h-5" />
                  How to Play
                </Button>
              </div>
            </motion.div>
          )}

          {screen === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="flex flex-col gap-6 max-w-sm w-full relative z-10"
            >
              <button
                onClick={() => {
                  setScreen('home');
                  setError('');
                }}
                className="text-foreground/60 hover:text-foreground transition-colors self-start"
              >
                ← Back
              </button>

              <div>
                <h2 className="text-2xl font-bold text-foreground font-heading">Create a Room</h2>
                <p className="text-foreground/60 mt-1">Enter your name to get started</p>
              </div>

              <Input
                label="Your Name"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => {
                  setPlayerName(e.target.value);
                  setError('');
                }}
                error={error}
                fullWidth
                maxLength={20}
                autoFocus
              />

              <Button size="lg" fullWidth onClick={handleCreateRoom}>
                Create Room
              </Button>
            </motion.div>
          )}

          {screen === 'join' && (
            <motion.div
              key="join"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="flex flex-col gap-6 max-w-sm w-full relative z-10"
            >
              <button
                onClick={() => {
                  setScreen('home');
                  setError('');
                }}
                className="text-foreground/60 hover:text-foreground transition-colors self-start"
              >
                ← Back
              </button>

              <div>
                <h2 className="text-2xl font-bold text-foreground font-heading">Join a Room</h2>
                <p className="text-foreground/60 mt-1">Enter the room code from your friend</p>
              </div>

              <Input
                label="Your Name"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => {
                  setPlayerName(e.target.value);
                  setError('');
                }}
                fullWidth
                maxLength={20}
                autoFocus
              />

              <Input
                label="Room Code"
                placeholder="XXXXXX"
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  setError('');
                }}
                error={error}
                fullWidth
                maxLength={6}
                className="text-center text-2xl tracking-widest font-mono"
              />

              <Button size="lg" fullWidth onClick={handleJoinRoom}>
                Join Room
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
