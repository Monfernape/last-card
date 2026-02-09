'use client';

import { useCallback, useEffect, useState } from 'react';
import { soundManager, playSound, SoundName } from '@/lib/sounds';
import { hapticManager, triggerHaptic, HapticPattern } from '@/lib/haptics';

// Map game events to sound + haptic combinations
type GameEvent =
  | 'cardPlay'
  | 'cardDraw'
  | 'cardSelect'
  | 'penalty'
  | 'aceOfSpadesPenalty'
  | 'stackedPenalty'
  | 'skip'
  | 'reverse'
  | 'wildcard'
  | 'lastCard'
  | 'yourTurn'
  | 'win'
  | 'lose'
  | 'buttonClick'
  | 'error';

const EVENT_MAPPINGS: Record<GameEvent, { sound: SoundName; haptic: HapticPattern }> = {
  cardPlay: { sound: 'cardPlay', haptic: 'medium' },
  cardDraw: { sound: 'cardDraw', haptic: 'light' },
  cardSelect: { sound: 'cardFlip', haptic: 'light' },
  penalty: { sound: 'penalty', haptic: 'heavy' },
  aceOfSpadesPenalty: { sound: 'aceOfSpadesPenalty', haptic: 'error' },
  stackedPenalty: { sound: 'stackedPenalty', haptic: 'error' },
  skip: { sound: 'skip', haptic: 'double' },
  reverse: { sound: 'reverse', haptic: 'double' },
  wildcard: { sound: 'wildcard', haptic: 'triple' },
  lastCard: { sound: 'lastCard', haptic: 'success' },
  yourTurn: { sound: 'yourTurn', haptic: 'warning' },
  win: { sound: 'win', haptic: 'success' },
  lose: { sound: 'lose', haptic: 'error' },
  buttonClick: { sound: 'buttonClick', haptic: 'light' },
  error: { sound: 'error', haptic: 'error' },
};

export function useFeedback() {
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [hapticEnabled, setHapticEnabledState] = useState(true);
  const [hapticSupported, setHapticSupported] = useState(false);

  // Initialize state from managers
  useEffect(() => {
    setSoundEnabledState(soundManager.isEnabled());
    setHapticEnabledState(hapticManager.isEnabled());
    setHapticSupported(hapticManager.isSupported());

    // Initialize sound manager on first user interaction
    const initOnInteraction = () => {
      soundManager.init();
      document.removeEventListener('click', initOnInteraction);
      document.removeEventListener('touchstart', initOnInteraction);
    };
    document.addEventListener('click', initOnInteraction);
    document.addEventListener('touchstart', initOnInteraction);

    return () => {
      document.removeEventListener('click', initOnInteraction);
      document.removeEventListener('touchstart', initOnInteraction);
    };
  }, []);

  // Trigger feedback for a game event
  const trigger = useCallback((event: GameEvent) => {
    const mapping = EVENT_MAPPINGS[event];
    if (mapping) {
      playSound(mapping.sound);
      triggerHaptic(mapping.haptic);
    }
  }, []);

  // Trigger only sound
  const sound = useCallback((name: SoundName) => {
    playSound(name);
  }, []);

  // Trigger only haptic
  const haptic = useCallback((pattern: HapticPattern) => {
    triggerHaptic(pattern);
  }, []);

  // Toggle sound
  const setSoundEnabled = useCallback((enabled: boolean) => {
    soundManager.setEnabled(enabled);
    setSoundEnabledState(enabled);
  }, []);

  // Toggle haptics
  const setHapticEnabled = useCallback((enabled: boolean) => {
    hapticManager.setEnabled(enabled);
    setHapticEnabledState(enabled);
  }, []);

  // Set sound volume
  const setVolume = useCallback((volume: number) => {
    soundManager.setVolume(volume);
  }, []);

  return {
    // Trigger combined feedback
    trigger,
    // Individual triggers
    sound,
    haptic,
    // State
    soundEnabled,
    hapticEnabled,
    hapticSupported,
    // Setters
    setSoundEnabled,
    setHapticEnabled,
    setVolume,
    volume: soundManager.getVolume(),
  };
}

// Export types for use elsewhere
export type { GameEvent, SoundName, HapticPattern };
