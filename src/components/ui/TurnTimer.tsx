'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TURN_TIME_LIMIT } from '@/lib/types';

interface TurnTimerProps {
  isMyTurn: boolean;
  turnStartTime: number;
  duration?: number;
}

export function TurnTimer({
  isMyTurn,
  turnStartTime,
  duration = TURN_TIME_LIMIT,
}: TurnTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [progress, setProgress] = useState(100);

  // Update timer every 100ms
  useEffect(() => {
    if (!turnStartTime || turnStartTime === 0) {
      setTimeLeft(duration);
      setProgress(100);
      return;
    }

    const updateTimer = () => {
      const elapsed = Date.now() - turnStartTime;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);
      setProgress((remaining / duration) * 100);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 100);

    return () => clearInterval(interval);
  }, [turnStartTime, duration]);

  const seconds = Math.ceil(timeLeft / 1000);

  // Only urgent in last 5 seconds
  const isUrgent = seconds <= 5;

  // Don't show if not playing
  if (!turnStartTime || turnStartTime === 0) return null;

  // Calculate stroke values for circular progress
  const size = 56;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress / 100);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative ${isMyTurn ? '' : 'opacity-50'}`}
    >
      {/* Circular timer */}
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background circle */}
        <svg
          className="absolute inset-0 -rotate-90"
          width={size}
          height={size}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-white/10"
          />
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={isUrgent ? 'text-red-500' : 'text-green-400'}
            style={{ transition: 'stroke-dashoffset 0.1s linear, color 0.3s' }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            key={seconds}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`
              text-lg font-bold tabular-nums
              ${isUrgent ? 'text-red-400' : 'text-foreground'}
            `}
          >
            {seconds}
          </motion.span>
        </div>

        {/* Pulse effect when urgent */}
        {isUrgent && isMyTurn && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-red-500"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        )}
      </div>
    </motion.div>
  );
}
