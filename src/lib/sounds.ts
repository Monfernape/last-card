'use client';

import { Howl, Howler } from 'howler';

// Sound types used in the game
export type SoundName =
  | 'cardPlay'
  | 'cardDraw'
  | 'cardFlip'
  | 'penalty'
  | 'skip'
  | 'reverse'
  | 'wildcard'
  | 'lastCard'
  | 'yourTurn'
  | 'win'
  | 'lose'
  | 'buttonClick'
  | 'error';

// Sound configuration
interface SoundConfig {
  src: string[];
  volume?: number;
  rate?: number;
}

const SOUND_CONFIGS: Record<SoundName, SoundConfig> = {
  cardPlay: { src: ['/sounds/card-play.mp3', '/sounds/card-play.webm'], volume: 0.6 },
  cardDraw: { src: ['/sounds/card-draw.mp3', '/sounds/card-draw.webm'], volume: 0.5 },
  cardFlip: { src: ['/sounds/card-flip.mp3', '/sounds/card-flip.webm'], volume: 0.4 },
  penalty: { src: ['/sounds/penalty.mp3', '/sounds/penalty.webm'], volume: 0.7 },
  skip: { src: ['/sounds/skip.mp3', '/sounds/skip.webm'], volume: 0.5 },
  reverse: { src: ['/sounds/reverse.mp3', '/sounds/reverse.webm'], volume: 0.5 },
  wildcard: { src: ['/sounds/wildcard.mp3', '/sounds/wildcard.webm'], volume: 0.6 },
  lastCard: { src: ['/sounds/last-card.mp3', '/sounds/last-card.webm'], volume: 0.8 },
  yourTurn: { src: ['/sounds/your-turn.mp3', '/sounds/your-turn.webm'], volume: 0.5 },
  win: { src: ['/sounds/win.mp3', '/sounds/win.webm'], volume: 0.8 },
  lose: { src: ['/sounds/lose.mp3', '/sounds/lose.webm'], volume: 0.6 },
  buttonClick: { src: ['/sounds/click.mp3', '/sounds/click.webm'], volume: 0.3 },
  error: { src: ['/sounds/error.mp3', '/sounds/error.webm'], volume: 0.4 },
};

// Singleton sound manager
class SoundManager {
  private sounds: Map<SoundName, Howl> = new Map();
  private enabled: boolean = true;
  private volume: number = 1.0;
  private initialized: boolean = false;
  private audioContext: AudioContext | null = null;

  constructor() {
    // Check localStorage for preferences
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('soundEnabled');
      this.enabled = stored !== 'false';
      const storedVolume = localStorage.getItem('soundVolume');
      if (storedVolume) this.volume = parseFloat(storedVolume);
    }
  }

  // Initialize sounds (call after user interaction)
  init() {
    if (this.initialized) return;

    // Try to create audio context for fallback sounds
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    } catch {
      console.warn('Web Audio API not supported');
    }

    // Preload all sounds
    Object.entries(SOUND_CONFIGS).forEach(([name, config]) => {
      const sound = new Howl({
        src: config.src,
        volume: (config.volume || 1.0) * this.volume,
        preload: true,
        onloaderror: () => {
          // Sound file not found - will use synthesized fallback
          console.debug(`Sound ${name} not found, using fallback`);
        },
      });
      this.sounds.set(name as SoundName, sound);
    });

    this.initialized = true;
  }

  // Play a sound
  play(name: SoundName) {
    if (!this.enabled) return;

    // Initialize on first play (requires user interaction)
    if (!this.initialized) {
      this.init();
    }

    const sound = this.sounds.get(name);
    if (sound && sound.state() === 'loaded') {
      sound.play();
    } else {
      // Use synthesized fallback
      this.playSynthesized(name);
    }
  }

  // Synthesized fallback sounds using Web Audio API
  private playSynthesized(name: SoundName) {
    if (!this.audioContext || !this.enabled) return;

    const ctx = this.audioContext;
    const now = ctx.currentTime;

    // Resume context if suspended
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Different sounds based on type
    switch (name) {
      case 'cardPlay':
      case 'cardFlip':
        oscillator.frequency.setValueAtTime(800, now);
        oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        gainNode.gain.setValueAtTime(0.2 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        oscillator.start(now);
        oscillator.stop(now + 0.1);
        break;

      case 'cardDraw':
        oscillator.frequency.setValueAtTime(400, now);
        oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.08);
        gainNode.gain.setValueAtTime(0.15 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        oscillator.start(now);
        oscillator.stop(now + 0.08);
        break;

      case 'penalty':
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, now);
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.3);
        gainNode.gain.setValueAtTime(0.3 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
        break;

      case 'skip':
        oscillator.frequency.setValueAtTime(600, now);
        oscillator.frequency.setValueAtTime(400, now + 0.05);
        oscillator.frequency.setValueAtTime(600, now + 0.1);
        gainNode.gain.setValueAtTime(0.2 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        oscillator.start(now);
        oscillator.stop(now + 0.15);
        break;

      case 'reverse':
        oscillator.frequency.setValueAtTime(400, now);
        oscillator.frequency.linearRampToValueAtTime(800, now + 0.1);
        oscillator.frequency.linearRampToValueAtTime(400, now + 0.2);
        gainNode.gain.setValueAtTime(0.2 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
        break;

      case 'wildcard':
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(300, now);
        oscillator.frequency.exponentialRampToValueAtTime(900, now + 0.15);
        gainNode.gain.setValueAtTime(0.25 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
        break;

      case 'lastCard':
        // Two-tone alert
        oscillator.frequency.setValueAtTime(880, now);
        oscillator.frequency.setValueAtTime(1100, now + 0.1);
        oscillator.frequency.setValueAtTime(880, now + 0.2);
        gainNode.gain.setValueAtTime(0.3 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
        break;

      case 'yourTurn':
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523, now); // C5
        oscillator.frequency.setValueAtTime(659, now + 0.1); // E5
        oscillator.frequency.setValueAtTime(784, now + 0.2); // G5
        gainNode.gain.setValueAtTime(0.2 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
        break;

      case 'win':
        // Victory fanfare
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(523, now);
        oscillator.frequency.setValueAtTime(659, now + 0.15);
        oscillator.frequency.setValueAtTime(784, now + 0.3);
        oscillator.frequency.setValueAtTime(1047, now + 0.45);
        gainNode.gain.setValueAtTime(0.3 * this.volume, now);
        gainNode.gain.setValueAtTime(0.3 * this.volume, now + 0.4);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        oscillator.start(now);
        oscillator.stop(now + 0.6);
        break;

      case 'lose':
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(400, now);
        oscillator.frequency.exponentialRampToValueAtTime(150, now + 0.4);
        gainNode.gain.setValueAtTime(0.2 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        oscillator.start(now);
        oscillator.stop(now + 0.4);
        break;

      case 'buttonClick':
        oscillator.frequency.setValueAtTime(1000, now);
        gainNode.gain.setValueAtTime(0.1 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        oscillator.start(now);
        oscillator.stop(now + 0.05);
        break;

      case 'error':
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(200, now);
        oscillator.frequency.setValueAtTime(150, now + 0.1);
        gainNode.gain.setValueAtTime(0.15 * this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        oscillator.start(now);
        oscillator.stop(now + 0.15);
        break;
    }
  }

  // Enable/disable sounds
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('soundEnabled', String(enabled));
    }
    if (!enabled) {
      Howler.mute(true);
    } else {
      Howler.mute(false);
    }
  }

  isEnabled() {
    return this.enabled;
  }

  // Set master volume (0-1)
  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (typeof window !== 'undefined') {
      localStorage.setItem('soundVolume', String(this.volume));
    }
    Howler.volume(this.volume);
  }

  getVolume() {
    return this.volume;
  }
}

// Export singleton instance
export const soundManager = new SoundManager();

// Convenience function
export function playSound(name: SoundName) {
  soundManager.play(name);
}
