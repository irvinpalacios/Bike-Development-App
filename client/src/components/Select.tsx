import React from 'react';

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
  placeholder?: string;
}

export function Select({
  label,
  options,
  error,
  placeholder,
  id,
  className = '',
  ...rest
}: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {/* Instrument-panel label style */}
      <label htmlFor={selectId} className="label-panel">
        {label}
        {rest.required && <span className="ml-1 text-primary">*</span>}
      </label>

      <select
        id={selectId}
        className={[
          'bg-surface-high rounded-none text-on-surface text-sm px-3 py-2',
          'border border-white/[0.12]',
          'focus:outline-none focus:border-primary focus:shadow-glow-primary-focus',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'transition-all duration-150',
          '[color-scheme:dark]',
          error ? 'border-rose-500/60' : '',
          className,
        ].join(' ')}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled className="bg-surface-high text-on-muted">
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-surface-high text-on-surface">
            {opt.label}
          </option>
        ))}
      </select>

      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
