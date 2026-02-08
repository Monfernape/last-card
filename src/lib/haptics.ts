'use client';

// Haptic feedback patterns for different game events
export type HapticPattern =
  | 'light'      // Light tap - card select, button tap
  | 'medium'     // Medium - card play
  | 'heavy'      // Heavy - penalty received
  | 'success'    // Success pattern - win, last card announced
  | 'warning'    // Warning - your turn, last card reminder
  | 'error'      // Error - invalid move
  | 'double'     // Double tap - skip, reverse
  | 'triple';    // Triple tap - wildcard

// Vibration patterns (in milliseconds)
// Format: [vibrate, pause, vibrate, pause, ...]
const HAPTIC_PATTERNS: Record<HapticPattern, number | number[]> = {
  light: 10,
  medium: 25,
  heavy: 50,
  success: [30, 50, 30, 50, 50],
  warning: [20, 30, 20],
  error: [50, 30, 50],
  double: [20, 40, 20],
  triple: [15, 30, 15, 30, 15],
};

class HapticManager {
  private enabled: boolean = true;
  private supported: boolean = false;

  constructor() {
    // Check if vibration API is supported
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
      this.supported = 'vibrate' in navigator;

      // Check localStorage for preference
      const stored = localStorage.getItem('hapticsEnabled');
      this.enabled = stored !== 'false';
    }
  }

  // Trigger haptic feedback
  trigger(pattern: HapticPattern) {
    if (!this.enabled || !this.supported) return;

    try {
      const vibrationPattern = HAPTIC_PATTERNS[pattern];
      navigator.vibrate(vibrationPattern);
    } catch {
      // Silently fail if vibration not available
      console.debug('Haptic feedback failed');
    }
  }

  // Enable/disable haptics
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('hapticsEnabled', String(enabled));
    }
  }

  isEnabled() {
    return this.enabled;
  }

  isSupported() {
    return this.supported;
  }

  // Stop any ongoing vibration
  cancel() {
    if (this.supported) {
      try {
        navigator.vibrate(0);
      } catch {
        // Silently fail
      }
    }
  }
}

// Export singleton instance
export const hapticManager = new HapticManager();

// Convenience function
export function triggerHaptic(pattern: HapticPattern) {
  hapticManager.trigger(pattern);
}

// Combined sound + haptic feedback for common game events
export const feedback = {
  cardSelect: () => triggerHaptic('light'),
  cardPlay: () => triggerHaptic('medium'),
  cardDraw: () => triggerHaptic('light'),
  penalty: () => triggerHaptic('heavy'),
  skip: () => triggerHaptic('double'),
  reverse: () => triggerHaptic('double'),
  wildcard: () => triggerHaptic('triple'),
  lastCard: () => triggerHaptic('success'),
  yourTurn: () => triggerHaptic('warning'),
  win: () => triggerHaptic('success'),
  lose: () => triggerHaptic('error'),
  error: () => triggerHaptic('error'),
  buttonTap: () => triggerHaptic('light'),
};
