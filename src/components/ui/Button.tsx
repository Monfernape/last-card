'use client';

import { forwardRef, ReactNode, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { triggerHaptic } from '@/lib/haptics';
import { playSound } from '@/lib/sounds';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  title?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-active text-white hover:opacity-90 active:opacity-80',
  secondary:
    'bg-surface-elevated text-foreground border border-border hover:bg-surface hover:border-border-subtle',
  ghost:
    'bg-transparent text-foreground hover:bg-surface-elevated',
  danger:
    'bg-danger text-white hover:opacity-90 active:opacity-80',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm rounded-lg',
  md: 'h-11 px-5 text-base rounded-xl',
  lg: 'h-14 px-7 text-lg rounded-2xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      disabled,
      className = '',
      onClick,
      type = 'button',
      title,
    },
    ref
  ) => {
    const handleClick = useCallback(() => {
      triggerHaptic('light');
      playSound('buttonClick');
      onClick?.();
    }, [onClick]);

    return (
      <motion.button
        ref={ref}
        type={type}
        title={title}
        whileTap={{ scale: 0.97 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        disabled={disabled || loading}
        onClick={handleClick}
        className={`
          inline-flex items-center justify-center gap-2
          font-medium select-none touch-none
          transition-colors duration-150
          disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
