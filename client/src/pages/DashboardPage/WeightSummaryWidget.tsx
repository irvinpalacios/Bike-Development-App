/** Format ISO date "YYYY-MM-DD" as "Mar 20, 2026". */
function fmtDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface WeightSummaryWidgetProps {
  currentWeight: number | null;
  goalWeight: number | null;
  changeThisMonth: number | null;
  projectedArrival: string | null;
}

export function WeightSummaryWidget({
  currentWeight,
  goalWeight,
  changeThisMonth,
  projectedArrival,
}: WeightSummaryWidgetProps) {
  if (!currentWeight) {
    return (
      <p className="text-sm text-on-muted italic">
        No weight entries yet — log your weight to see progress.
      </p>
    );
  }

  const lbsToGoal =
    currentWeight && goalWeight
      ? Math.round((currentWeight - goalWeight) * 10) / 10
      : null;

  return (
    <div className="flex flex-col gap-3">
      {/* Current weight — Lexend display */}
      <div className="flex items-end gap-1.5">
        <span className="font-lexend text-5xl font-bold italic text-on-surface leading-none">
          {currentWeight}
        </span>
        <span className="mb-1 label-panel ml-1">lbs</span>
      </div>

      {/* Stats grid — surface-high tiles, no borders */}
      <div className="grid grid-cols-3 gap-2">
        {goalWeight && (
          <div className="bg-surface-high px-2 py-2.5 text-center">
            <p className="font-lexend text-sm font-bold italic text-on-surface">{goalWeight}</p>
            <p className="label-panel mt-0.5">goal</p>
          </div>
        )}

        {lbsToGoal !== null && (
          <div className="bg-surface-high px-2 py-2.5 text-center">
            <p className={`font-lexend text-sm font-bold italic ${lbsToGoal <= 0 ? 'text-secondary' : 'text-on-surface'}`}>
              {lbsToGoal <= 0 ? '✓' : `${lbsToGoal}`}
            </p>
            <p className="label-panel mt-0.5">to go</p>
          </div>
        )}

        {changeThisMonth !== null && (
          <div className="bg-surface-high px-2 py-2.5 text-center">
            {/* Weight loss = secondary (cyber lime = fuel/reward), gain = primary (engine) */}
            <p className={`font-lexend text-sm font-bold italic ${
              changeThisMonth < 0
                ? 'text-secondary'
                : changeThisMonth > 0
                ? 'text-primary'
                : 'text-on-muted'
            }`}>
              {changeThisMonth > 0 ? '+' : ''}{changeThisMonth}
            </p>
            <p className="label-panel mt-0.5">30 days</p>
          </div>
        )}
      </div>

      {/* Projected arrival */}
      {projectedArrival && (
        <p className="text-xs text-on-muted">
          On track for{' '}
          <span className="text-on-surface font-medium">{fmtDate(projectedArrival)}</span>
          {' '}at this pace.
        </p>
      )}
    </div>
  );
}
