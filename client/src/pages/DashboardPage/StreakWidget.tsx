interface StreakWidgetProps {
  current: number;
  best: number;
}

/**
 * Displays current consecutive-week streak and all-time best.
 * A streak week = Mon–Sun with ≥ 3 rides logged.
 * When active, the current number pulses — high energy, reward feel.
 */
export function StreakWidget({ current, best }: StreakWidgetProps) {
  const isActive = current > 0;

  // Flame count: 0 → none, 1–2 → one, 3–5 → two, 6+ → three
  const flames = current === 0 ? '' : current < 3 ? '🔥' : current < 6 ? '🔥🔥' : '🔥🔥🔥';

  // Color: primary when streaking, muted when zero
  const currentColor = isActive ? 'text-primary' : 'text-on-muted';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-4">
        {/* Current streak — pulses when active */}
        <div className={`flex flex-col items-center ${isActive ? 'animate-streak-pulse' : ''}`}>
          <span className={`font-lexend text-5xl font-bold italic leading-none ${currentColor}`}>
            {current}
          </span>
          <span className="label-panel mt-1">current</span>
        </div>

        {/* Separator */}
        <span className="mb-5 text-on-muted/30 font-lexend text-2xl">·</span>

        {/* Best streak */}
        <div className="flex flex-col items-center">
          <span className="font-lexend text-2xl font-semibold italic text-on-muted leading-none">
            {best}
          </span>
          <span className="label-panel mt-1">best</span>
        </div>
      </div>

      {flames && <p className="text-base leading-none mt-1">{flames}</p>}

      <p className="text-xs text-on-muted">
        {current === 0
          ? 'Log 3 rides this week to start a streak.'
          : `${current} week${current !== 1 ? 's' : ''} in a row with ≥ 3 rides.`}
      </p>
    </div>
  );
}
