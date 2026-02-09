'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RECORDING_DURATION = 5000; // 5 seconds

// Get best supported MIME type for audio recording
function getSupportedMimeType(): string {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/wav',
  ];

  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return ''; // Let browser decide
}

interface VoiceRecorderProps {
  onSend: (audioBase64: string) => void;
  disabled?: boolean;
}

export function VoiceRecorder({ onSend, disabled = false }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check for microphone permission on mount
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then((stream) => {
        setHasPermission(true);
        // Stop the test stream
        stream.getTracks().forEach(track => track.stop());
      })
      .catch(() => setHasPermission(false));
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsRecording(false);
    setProgress(0);
  }, []);

  const startRecording = useCallback(async () => {
    if (disabled || isRecording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });

      streamRef.current = stream;
      setHasPermission(true);

      // Get the best supported MIME type
      const mimeType = getSupportedMimeType();
      const options: MediaRecorderOptions = mimeType ? { mimeType } : {};

      const mediaRecorder = new MediaRecorder(stream, options);
      console.log('[VoiceRecorder] Using MIME type:', mediaRecorder.mimeType);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log('[VoiceRecorder] Chunk received:', event.data.size, 'bytes');
        }
      };

      mediaRecorder.onstop = () => {
        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }

        // Only process if we have data
        if (audioChunksRef.current.length === 0) {
          console.error('[VoiceRecorder] No audio data recorded');
          return;
        }

        // Create blob from all chunks using the recorder's actual MIME type
        const actualMimeType = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: actualMimeType });
        console.log('[VoiceRecorder] Created blob:', audioBlob.size, 'bytes, type:', actualMimeType);

        // Convert to base64 and send
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          if (base64 && base64.startsWith('data:')) {
            console.log('[VoiceRecorder] Sending audio, length:', base64.length);
            onSend(base64);
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      // Start recording - request data every 100ms for smoother capture
      mediaRecorder.start(100);
      setIsRecording(true);
      setProgress(0);

      // Progress update every 50ms
      const startTime = Date.now();
      progressIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        setProgress(Math.min(elapsed / RECORDING_DURATION, 1));
      }, 50);

      // Auto-stop after duration
      timeoutRef.current = setTimeout(() => {
        stopRecording();
      }, RECORDING_DURATION);

    } catch (error) {
      console.error('[VoiceRecorder] Failed to start recording:', error);
      setHasPermission(false);
    }
  }, [disabled, isRecording, onSend, stopRecording]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [stopRecording]);

  if (hasPermission === false) {
    return (
      <div className="text-xs text-muted text-center px-2">
        Mic access denied
      </div>
    );
  }

  return (
    <div className="relative">
      <motion.button
        onClick={startRecording}
        disabled={disabled || isRecording}
        className={`
          relative w-14 h-14 rounded-full flex items-center justify-center
          transition-all duration-200
          ${isRecording
            ? 'bg-red-500 scale-110'
            : 'bg-surface-light hover:bg-surface active:scale-95'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          shadow-lg
        `}
        whileTap={!disabled && !isRecording ? { scale: 0.95 } : {}}
      >
        {/* Progress ring when recording */}
        <AnimatePresence>
          {isRecording && (
            <motion.svg
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 w-full h-full -rotate-90"
            >
              <circle
                cx="50%"
                cy="50%"
                r="45%"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-white/30"
              />
              <circle
                cx="50%"
                cy="50%"
                r="45%"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="text-white"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress)}`}
                style={{ transition: 'stroke-dashoffset 0.05s linear' }}
              />
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Mic icon */}
        <motion.svg
          animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.5, repeat: isRecording ? Infinity : 0 }}
          className={`w-6 h-6 ${isRecording ? 'text-white' : 'text-muted'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </motion.svg>
      </motion.button>

      {/* Recording indicator */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap"
          >
            <motion.span
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="text-xs font-bold text-red-400"
            >
              {Math.ceil((1 - progress) * 3)}s
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
