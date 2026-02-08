'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/Button';
import { SUIT_SYMBOLS } from '@/lib/types';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  SkipForward,
  AlertTriangle,
  Zap,
  Crown,
} from 'lucide-react';

type SceneId = 'welcome' | 'basics' | 'two' | 'eight' | 'jack' | 'aces' | 'lastcard' | 'ready';

// Game-like loading screen
function LoadingScreen({ progress }: { progress: number }) {
  const suits = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
  const tips = [
    'Match cards by suit or rank...',
    'Play a 2 to stack penalties...',
    'Jacks are wild cards...',
    'Don\'t forget to say "Last Card!"',
  ];
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((i) => (i + 1) % tips.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [tips.length]);

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center gap-8">
      {/* Animated card suits */}
      <div className="flex gap-4">
        {suits.map((suit, i) => (
          <motion.span
            key={suit}
            className="text-4xl"
            initial={{ y: 0, opacity: 0.5 }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1,
              delay: i * 0.15,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              color:
                suit === 'hearts' || suit === 'diamonds'
                  ? 'var(--hearts)'
                  : suit === 'clubs'
                  ? 'var(--clubs)'
                  : 'var(--spades)',
            }}
          >
            {SUIT_SYMBOLS[suit]}
          </motion.span>
        ))}
      </div>

      {/* Title */}
      <motion.h1
        className="text-3xl font-bold font-heading text-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        Last Card
      </motion.h1>

      {/* Progress bar */}
      <div className="w-64">
        <div className="h-2 bg-surface rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-spades to-hearts"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <p className="text-center text-sm text-foreground/50 mt-2">
          Loading... {Math.round(progress)}%
        </p>
      </div>

      {/* Rotating tips */}
      <AnimatePresence mode="wait">
        <motion.p
          key={tipIndex}
          className="text-sm text-foreground/60 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {tips[tipIndex]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

// Dynamic import for 3D canvas - renders all scenes, shows current one
const OnboardingCanvas = dynamic(
  () => import('@/components/3d/OnboardingCanvas').then((mod) => mod.OnboardingCanvas),
  { ssr: false }
);

interface OnboardingProps {
  onComplete: () => void;
}

interface TutorialStep {
  id: SceneId;
  title: string;
  description: string;
  icon: React.ReactNode;
}

// Last card warning visual (shows the automatic indicator that appears on player slots)
function LastCardVisual() {
  return (
    <div className="flex flex-col items-center gap-4 h-[200px] justify-center">
      {/* Simulated player slot with last card warning */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="relative"
      >
        {/* Player avatar with danger glow */}
        <motion.div
          animate={{
            boxShadow: [
              '0 0 0 0 rgba(239, 68, 68, 0)',
              '0 0 20px 8px rgba(239, 68, 68, 0.4)',
              '0 0 0 0 rgba(239, 68, 68, 0)',
            ],
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-16 h-16 rounded-full bg-danger/20 border-2 border-danger flex items-center justify-center"
        >
          <span className="text-2xl">👤</span>
        </motion.div>
        {/* Card count badge */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-danger text-white text-xs font-bold flex items-center justify-center">
          1
        </div>
      </motion.div>

      {/* Last Card warning badge */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-danger/20 border border-danger/50 rounded-full"
      >
        <AlertTriangle className="w-4 h-4 text-danger" />
        <span className="text-sm font-semibold text-danger">LAST CARD!</span>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-sm text-foreground/60 text-center"
      >
        A warning automatically appears<br />when any player has one card left
      </motion.p>
    </div>
  );
}

const STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Last Card!',
    description: 'A fast-paced card game where you race to empty your hand. Let\'s learn how to play!',
    icon: <Sparkles className="w-8 h-8 text-warning" />,
  },
  {
    id: 'basics',
    title: 'Basic Gameplay',
    description: 'Match the top card by either suit or number. For example, on a 6♥, you can play any 6 or any ♥.',
    icon: <span className="text-3xl">🎯</span>,
  },
  {
    id: 'two',
    title: 'The Penalty 2',
    description: 'When someone plays a 2, you must play another 2 or pick up cards! Penalties stack: 2→4→6→8 cards.',
    icon: <AlertTriangle className="w-8 h-8 text-danger" />,
  },
  {
    id: 'eight',
    title: 'The Skip 8',
    description: 'Play an 8 to skip the next player\'s turn. In a 2-player game, this means you go again!',
    icon: <SkipForward className="w-8 h-8 text-clubs" />,
  },
  {
    id: 'jack',
    title: 'The Wild Jack',
    description: 'Jack can be played on anything! Choose the next suit. But be careful - you can\'t use it as your last card.',
    icon: <Zap className="w-8 h-8 text-warning" />,
  },
  {
    id: 'aces',
    title: 'The Powerful Aces',
    description: 'Ace of Spades = 5 card penalty (unavoidable). Other Aces reverse the play direction!',
    icon: <Crown className="w-8 h-8 text-spades" />,
  },
  {
    id: 'lastcard',
    title: 'Watch for Last Card!',
    description: 'When any player is down to their last card, a warning appears. Stop them before they win!',
    icon: <AlertTriangle className="w-8 h-8 text-danger" />,
  },
  {
    id: 'ready',
    title: 'You\'re Ready!',
    description: 'Be the first to empty your hand and win. The last player with cards loses. Good luck!',
    icon: <span className="text-4xl">🏆</span>,
  },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  // Simulate loading progress while 3D assets load
  useEffect(() => {
    if (isLoaded) return;

    const interval = setInterval(() => {
      setLoadProgress((prev) => {
        // Slow down as we approach 90% (wait for actual ready signal)
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [isLoaded]);

  const handleReady = useCallback(() => {
    // Quickly finish progress bar and show content
    setLoadProgress(100);
    setTimeout(() => setIsLoaded(true), 300);
  }, []);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const step = STEPS[currentStep];

  // Show game-like loading screen while 3D assets load
  if (!isLoaded) {
    return (
      <>
        <LoadingScreen progress={loadProgress} />
        {/* Hidden canvas to preload all scenes */}
        <div className="fixed opacity-0 pointer-events-none" style={{ width: 1, height: 1 }}>
          <OnboardingCanvas currentScene="welcome" onReady={handleReady} />
        </div>
      </>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background flex flex-col"
    >
      {/* Skip button */}
      <div className="flex justify-end p-4">
        <button
          onClick={handleSkip}
          className="flex items-center gap-1 text-foreground/40 hover:text-foreground/60 transition-colors"
        >
          <span className="text-sm">Skip</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8">
        <div className="flex flex-col items-center gap-6 max-w-sm w-full text-center">
          {/* Icon - animated */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`icon-${step.id}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              {step.icon}
            </motion.div>
          </AnimatePresence>

          {/* Title - animated */}
          <AnimatePresence mode="wait">
            <motion.h2
              key={`title-${step.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="text-2xl font-bold text-foreground font-heading"
            >
              {step.title}
            </motion.h2>
          </AnimatePresence>

          {/* 3D Visual - PERSISTENT canvas, never unmounts */}
          <div className="min-h-[200px] flex items-center justify-center w-full relative">
            {/* 3D canvas stays mounted, just changes which scene is visible */}
            <div className={step.id === 'lastcard' ? 'opacity-0 pointer-events-none absolute inset-0' : ''}>
              <OnboardingCanvas currentScene={step.id} />
            </div>
            {/* 2D fallback for lastcard step */}
            {step.id === 'lastcard' && <LastCardVisual />}
          </div>

          {/* Description - animated */}
          <AnimatePresence mode="wait">
            <motion.p
              key={`desc-${step.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="text-foreground/70 leading-relaxed"
            >
              {step.description}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Progress & Navigation */}
      <div className="px-6 safe-area-inset-bottom">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {STEPS.map((_, index) => (
            <motion.div
              key={index}
              initial={false}
              animate={{
                scale: index === currentStep ? 1.2 : 1,
                backgroundColor: index === currentStep ? 'var(--active-suit)' : 'var(--border)',
              }}
              className="w-2 h-2 rounded-full"
            />
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="lg"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="flex-1"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </Button>
          <Button
            size="lg"
            onClick={handleNext}
            className="flex-1 bg-gradient-to-r from-spades to-hearts"
          >
            {currentStep === STEPS.length - 1 ? "Let's Play!" : 'Next'}
            {currentStep < STEPS.length - 1 && <ChevronRight className="w-5 h-5" />}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
