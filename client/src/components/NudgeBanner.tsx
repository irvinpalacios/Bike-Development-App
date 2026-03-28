import { useState, useEffect } from 'react';
import { getTodayLocalDate } from '../utils/date';

// ── Dismiss helpers ───────────────────────────────────────────────────────────

function dismissKey(): string {
  const today = getTodayLocalDate();
  return `nudge_banner_dismissed_${today}`;
}

function isDismissed(): boolean {
  try { return localStorage.getItem(dismissKey()) === '1'; }
  catch { return false; }
}

function markDismissed(): void {
  try { localStorage.setItem(dismissKey(), '1'); }
  catch { /* localStorage unavailable — silently ignore */ }
}

// ── Variant config — Kinetic Neon glassmorphism banners ───────────────────────

interface BannerVariant {
  bg: string;
  text: string;
  accent: string;
  icon: string;
}

// Tertiary-container glass base, accent varies by state
const VARIANTS: Record<'green' | 'yellow' | 'red', BannerVariant> = {
  green: {
    bg:     'bg-secondary/10 border border-secondary/20',
    text:   'text-secondary',
    accent: 'text-secondary',
    icon:   '⚡',
  },
  yellow: {
    bg:     'bg-amber-400/10 border border-amber-400/20',
    text:   'text-amber-400',
    accent: 'text-amber-400',
    icon:   '🎯',
  },
  red: {
    bg:     'bg-primary/10 border border-primary/20',
    text:   'text-primary',
    accent: 'text-primary',
    icon:   '🚴',
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

interface NudgeBannerProps {
  ridesCompleted: number;
  weeklyGoal: number;
  ridesRemaining: number;
}

export function NudgeBanner({
  ridesCompleted,
  weeklyGoal,
  ridesRemaining,
}: NudgeBannerProps) {
  const [visible, setVisible] = useState(!isDismissed());

  useEffect(() => {
    if (!isDismissed()) setVisible(true);
  }, [ridesCompleted]);

  if (!visible) return null;

  const variant: 'green' | 'yellow' | 'red' =
    ridesRemaining === 0 ? 'green' : ridesRemaining === 1 ? 'yellow' : 'red';

  const { bg, text, icon } = VARIANTS[variant];

  const message =
    ridesRemaining === 0
      ? `Goal crushed — ${ridesCompleted}/${weeklyGoal} rides this week. Keep the momentum.`
      : ridesRemaining === 1
      ? `One ride away from your ${weeklyGoal}-ride goal. Let's finish it.`
      : `${ridesRemaining} rides left this week to hit your goal of ${weeklyGoal}.`;

  function dismiss() {
    markDismissed();
    setVisible(false);
  }

  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-3 ${bg}`}>
      <div className="flex items-center gap-2.5">
        <span className="text-base leading-none">{icon}</span>
        <p className={`text-sm font-medium font-jakarta ${text}`}>{message}</p>
      </div>

      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className={`shrink-0 p-0.5 opacity-50 hover:opacity-100 transition-opacity ${text}`}
      >
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0
               111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414
               1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586
               10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
