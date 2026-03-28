import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, className = '', ...rest }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {/* Instrument-panel label style */}
      <label htmlFor={inputId} className="label-panel">
        {label}
        {rest.required && <span className="ml-1 text-primary">*</span>}
      </label>

      <input
        id={inputId}
        className={[
          // surface_container_highest background
          'bg-surface-high rounded-none text-on-surface text-sm px-3 py-2',
          // Ghost border — felt not seen
          'border border-white/[0.12]',
          // Focus: border transitions to full-opacity primary + outer glow
          'focus:outline-none focus:border-primary focus:shadow-glow-primary-focus',
          // Placeholder: muted at 50% opacity
          'placeholder-on-muted/50',
          // Disabled state
          'disabled:opacity-40 disabled:cursor-not-allowed',
          // Error state overrides the border
          error ? 'border-rose-500/60 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.25)]' : '',
          // Date inputs: color-scheme dark for native picker
          'transition-all duration-150',
          '[color-scheme:dark]',
          className,
        ].join(' ')}
        {...rest}
      />

      {error && <p className="text-xs text-rose-400">{error}</p>}
      {hint && !error && <p className="text-xs text-on-muted/70">{hint}</p>}
    </div>
  );
}
