import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

// Variant styles — Kinetic Neon design system
const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  // Primary: gradient engine, black text (on_primary_fixed), asymmetric speed shape
  // Left side sharp corners, right side rounded (0.75rem) — the "ignition" shape
  primary: [
    'bg-[linear-gradient(135deg,#FF5D23,#7a2000)] text-black font-semibold',
    'rounded-l-none rounded-r-xl',           // asymmetric speed shape
    'hover:shadow-glow-primary-md hover:brightness-110',
    'disabled:opacity-40 disabled:cursor-not-allowed',
    'transition-all duration-200',
  ].join(' '),

  // Secondary: surface container, muted text
  secondary: [
    'bg-surface-high text-on-muted',
    'rounded-l-none rounded-r-xl',
    'hover:bg-surface-bright hover:text-on-surface',
    'disabled:opacity-40 disabled:cursor-not-allowed',
    'transition-all duration-200',
  ].join(' '),

  // Danger: rose accent with glow
  danger: [
    'bg-rose-500/20 text-rose-400 border-ghost',
    'rounded-l-none rounded-r-xl',
    'hover:bg-rose-500/30 hover:text-rose-300',
    'disabled:opacity-40 disabled:cursor-not-allowed',
    'transition-all duration-200',
  ].join(' '),

  // Ghost: transparent with ghost border, primary text
  ghost: [
    'bg-transparent text-on-muted border-ghost',
    'rounded-l-none rounded-r-xl',
    'hover:bg-surface-high hover:text-on-surface',
    'disabled:opacity-40 disabled:cursor-not-allowed',
    'transition-all duration-200',
  ].join(' '),
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={[
        'inline-flex items-center justify-center gap-2',
        'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-1 focus:ring-offset-surface-dim',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(' ')}
      {...rest}
    >
      {loading && (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
