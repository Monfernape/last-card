'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Flame, SmilePlus } from 'lucide-react';
import { RoastTheme } from '@/lib/types';

interface QuickChatProps {
  onSend: (message: string, theme: RoastTheme) => void;
}

// Quick message presets
const QUICK_MESSAGES: Record<RoastTheme, string[]> = {
  angry: ['L', 'BOZO', 'GG EZ', 'SKILL ISSUE', 'GET REKT'],
  normal: ['GG', 'Nice!', 'Oops', 'GL', 'WP'],
};

// Emoji reactions
const QUICK_EMOJIS: Record<RoastTheme, string[]> = {
  angry: ['💀', '🔥', '🤡', '😂', '📉'],
  normal: ['👍', '😅', '🎉', '👏', '🃏'],
};

export function QuickChat({ onSend }: QuickChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<RoastTheme>('angry');

  const messages = QUICK_MESSAGES[theme];
  const emojis = QUICK_EMOJIS[theme];

  const handleSend = (message: string) => {
    onSend(message, theme);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-20 right-2 sm:right-4 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className={`
              absolute bottom-14 right-0 w-48 sm:w-56
              rounded-xl shadow-xl border
              ${theme === 'angry'
                ? 'bg-red-950/95 border-red-500/30'
                : 'bg-surface/95 border-border'}
              backdrop-blur-sm
            `}
          >
            {/* Theme toggle */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
              <span className="text-xs font-medium text-foreground/70">Theme</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setTheme('angry')}
                  className={`
                    p-1.5 rounded-lg transition-colors
                    ${theme === 'angry' ? 'bg-red-500/30 text-red-400' : 'text-foreground/50 hover:text-foreground'}
                  `}
                >
                  <Flame className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTheme('normal')}
                  className={`
                    p-1.5 rounded-lg transition-colors
                    ${theme === 'normal' ? 'bg-green-500/30 text-green-400' : 'text-foreground/50 hover:text-foreground'}
                  `}
                >
                  <SmilePlus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Emoji reactions */}
            <div className="px-2 py-2 border-b border-white/10">
              <div className="flex justify-between">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleSend(emoji)}
                    className="p-2 text-xl hover:scale-125 transition-transform active:scale-95"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick messages */}
            <div className="p-2 space-y-1">
              {messages.map((message) => (
                <button
                  key={message}
                  onClick={() => handleSend(message)}
                  className={`
                    w-full px-3 py-1.5 rounded-lg text-sm font-medium text-left
                    transition-colors
                    ${theme === 'angry'
                      ? 'hover:bg-red-500/20 text-red-200'
                      : 'hover:bg-white/10 text-foreground'}
                  `}
                >
                  {message}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-12 h-12 rounded-full shadow-lg
          flex items-center justify-center
          transition-colors
          ${isOpen
            ? 'bg-red-500 text-white'
            : 'bg-surface/90 text-foreground hover:bg-surface border border-border'}
        `}
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageCircle className="w-5 h-5" />
        )}
      </motion.button>
    </div>
  );
}
