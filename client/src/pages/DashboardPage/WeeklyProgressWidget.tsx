interface WeeklyProgressWidgetProps {
  ridesCompleted: number;
  weeklyGoal: number;
  ridesRemaining: number;
}

/**
 * Shows this-week ride count vs goal.
 * Progress bar glows like a neon tube (Charged Progress per design.md).
 */
export function WeeklyProgressWidget({
  ridesCompleted,
  weeklyGoal,
  ridesRemaining,
}: WeeklyProgressWidgetProps) {
  const pct = Math.min(100, Math.round((ridesCompleted / weeklyGoal) * 100));
  const goalMet = ridesCompleted >= weeklyGoal;

  // Bar color — secondary (cyber lime) for goal met, primary for in-progress, rose for zero
  const barColor = goalMet
    ? 'bg-secondary'
    : ridesCompleted === 0
    ? 'bg-primary/60'
    : 'bg-primary';

  // Neon tube glow — secondary glow when goal met, primary otherwise
  const barGlow = goalMet ? 'shadow-glow-secondary' : 'shadow-glow-primary';

  const nudgeText = goalMet
    ? 'Weekly goal reached.'
    : ridesRemaining === 1
    ? '1 ride away from your goal.'
    : `${ridesRemaining} rides left this week.`;

  const nudgeColor = goalMet ? 'text-secondary' : 'text-on-muted';

  return (
    <div className="flex flex-col gap-3">
      {/* Counts — Lexend display-lg for the "dopamine hit" */}
      <div className="flex items-end gap-1.5">
        <span className="font-lexend text-5xl font-bold italic text-on-surface leading-none">
          {ridesCompleted}
        </span>
        <span className="mb-1 text-xl text-on-muted font-lexend italic">
          / {weeklyGoal}
        </span>
        <span className="mb-1 label-panel ml-2">rides</span>
      </div>

      {/* Progress bar — edge-to-edge, flat/no border-radius, neon tube glow */}
      <div className="h-1.5 w-full bg-surface-bright overflow-hidden">
        <div
          className={`h-full transition-all duration-700 ${barColor} ${pct > 0 ? barGlow : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Nudge text */}
      <p className={`text-xs font-medium font-jakarta ${nudgeColor}`}>{nudgeText}</p>
    </div>
  );
}
