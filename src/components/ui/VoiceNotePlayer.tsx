'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { VoiceNoteMessage } from '@/lib/types';
import { PLAYER_COLOR_VALUES, PlayerColor } from '@/lib/types';

// Maximum time to show the player before auto-dismissing
const MAX_DISPLAY_TIME = 6000; // 6 seconds max

interface VoiceNotePlayerProps {
  voiceNote: VoiceNoteMessage;
  playerColor?: PlayerColor;
  onComplete: () => void;
}

export function VoiceNotePlayer({ voiceNote, playerColor = 'blue', onComplete }: VoiceNotePlayerProps) {
  const [status, setStatus] = useState<'loading' | 'playing' | 'ended' | 'error'>('loading');
  const audioRef = useRef<HTMLAudioElement>(null);
  const dismissTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasCompletedRef = useRef(false);

  const color = PLAYER_COLOR_VALUES[playerColor];

  // Ensure we only call onComplete once
  const handleComplete = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;

    // Clear any pending timeout
    if (dismissTimeoutRef.current) {
      clearTimeout(dismissTimeoutRef.current);
      dismissTimeoutRef.current = null;
    }

    console.log('[VoiceNotePlayer] Completing and dismissing');
    onComplete();
  }, [onComplete]);

  // Set up auto-dismiss timeout as safety net
  useEffect(() => {
    console.log('[VoiceNotePlayer] Mounted, setting up', MAX_DISPLAY_TIME, 'ms timeout');

    dismissTimeoutRef.current = setTimeout(() => {
      console.log('[VoiceNotePlayer] Auto-dismiss timeout reached');
      handleComplete();
    }, MAX_DISPLAY_TIME);

    return () => {
      if (dismissTimeoutRef.current) {
        clearTimeout(dismissTimeoutRef.current);
      }
    };
  }, [handleComplete]);

  // Validate audio data
  const isValidAudio = voiceNote.audio && voiceNote.audio.startsWith('data:');

  // Try to play on mount
  useEffect(() => {
    if (!isValidAudio) {
      console.error('[VoiceNotePlayer] Invalid audio data format');
      setStatus('error');
      setTimeout(handleComplete, 2000);
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    console.log('[VoiceNotePlayer] Audio data length:', voiceNote.audio.length);
    console.log('[VoiceNotePlayer] Audio MIME type:', voiceNote.audio.substring(5, 30));

    // Try autoplay after a small delay to ensure DOM is ready
    const playTimer = setTimeout(() => {
      audio.play()
        .then(() => {
          console.log('[VoiceNotePlayer] Autoplay started');
        })
        .catch((err) => {
          console.warn('[VoiceNotePlayer] Autoplay blocked:', err.name, err.message);
          // Keep showing so user can tap to play
          setStatus('loading');
        });
    }, 100);

    return () => clearTimeout(playTimer);
  }, [isValidAudio, voiceNote.audio, handleComplete]);

  // Handle audio events
  const handleCanPlay = () => {
    console.log('[VoiceNotePlayer] Audio can play');
  };

  const handlePlay = () => {
    console.log('[VoiceNotePlayer] Audio playing');
    setStatus('playing');
  };

  const handleEnded = () => {
    console.log('[VoiceNotePlayer] Audio ended');
    setStatus('ended');
    handleComplete();
  };

  const handleError = () => {
    const audio = audioRef.current;
    const errorCode = audio?.error?.code;
    const errorMessage = audio?.error?.message;
    console.error('[VoiceNotePlayer] Audio error - code:', errorCode, 'message:', errorMessage);

    // Don't show error state immediately - maybe the audio will recover
    // Just let the timeout handle dismissal
    if (status === 'loading') {
      console.log('[VoiceNotePlayer] Error during load, setting error state');
      setStatus('error');
    }
  };

  // Handle tap to play/replay
  const handleTap = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch((err) => {
        console.error('[VoiceNotePlayer] Manual play failed:', err.name, err.message);
      });
    }
  };

  if (!isValidAudio) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -20 }}
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50"
      onClick={handleTap}
    >
      {/* Hidden audio element - using HTML element for better compatibility */}
      <audio
        ref={audioRef}
        src={voiceNote.audio}
        preload="auto"
        playsInline
        onCanPlay={handleCanPlay}
        onPlay={handlePlay}
        onEnded={handleEnded}
        onError={handleError}
      />

      <div
        className="px-4 py-3 rounded-2xl backdrop-blur-md shadow-lg flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
        style={{
          backgroundColor: `${color}20`,
          borderColor: color,
          borderWidth: 2,
        }}
      >
        {/* Sound wave animation */}
        <div className="flex items-center gap-0.5 h-8">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1.5 rounded-full"
              style={{ backgroundColor: color }}
              animate={status === 'playing' ? {
                height: ['8px', '24px', '8px'],
              } : { height: '8px' }}
              transition={{
                duration: 0.4,
                repeat: status === 'playing' ? Infinity : 0,
                delay: i * 0.08,
              }}
            />
          ))}
        </div>

        {/* Player name */}
        <div className="flex flex-col">
          <span
            className="text-sm font-bold"
            style={{ color }}
          >
            {voiceNote.senderName}
          </span>
          <span className="text-xs text-muted">
            {status === 'playing' ? 'Playing...' :
             status === 'ended' ? 'Played' :
             status === 'error' ? 'Tap to retry' :
             'Tap to play'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
