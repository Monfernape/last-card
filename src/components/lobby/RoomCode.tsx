'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Share2 } from 'lucide-react';

interface RoomCodeProps {
  code: string;
}

export function RoomCode({ code }: RoomCodeProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const shareRoom = async () => {
    const url = window.location.href;
    const text = `Join my Last Card game! Room code: ${code}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Last Card',
          text,
          url,
        });
      } catch (error) {
        // User cancelled or share failed, fall back to copy
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface rounded-2xl p-6 border border-border"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-foreground/60 uppercase tracking-wide">
          Room Code
        </span>
        <div className="flex gap-2">
          <button
            onClick={copyToClipboard}
            className="p-2 rounded-lg hover:bg-surface-elevated transition-colors"
            title="Copy code"
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <Check className="w-5 h-5 text-success" />
                </motion.div>
              ) : (
                <motion.div
                  key="copy"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <Copy className="w-5 h-5 text-foreground/60" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
          <button
            onClick={shareRoom}
            className="p-2 rounded-lg hover:bg-surface-elevated transition-colors"
            title="Share room"
          >
            <Share2 className="w-5 h-5 text-foreground/60" />
          </button>
        </div>
      </div>

      <div
        onClick={copyToClipboard}
        className="flex justify-center gap-2 cursor-pointer"
      >
        {code.split('').map((char, index) => (
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="w-12 h-14 flex items-center justify-center text-2xl font-bold text-foreground bg-surface-elevated rounded-xl border border-border"
          >
            {char}
          </motion.span>
        ))}
      </div>

      <p className="text-center text-sm text-foreground/40 mt-4">
        Share this code with friends to invite them
      </p>
    </motion.div>
  );
}
