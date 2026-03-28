interface CompactSummaryRailProps {
  ridesCompleted: number;
  weeklyGoal: number;
  ridesRemaining: number;
  streakCurrent: number;
  streakBest: number;
  currentWeight: number | null;
  goalWeight: number | null;
  projectedArrival: string | null;
}

function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function ridesMessage(ridesRemaining: number): string {
  if (ridesRemaining === 0) {
    return 'Weekly goal hit. Push above plan if you have the legs.';
  }

  if (ridesRemaining === 1) {
    return 'One ride left. There is no excuse to leave the week unfinished.';
  }

  return `${ridesRemaining} rides still missing. The week needs action now.`;
}

export function CompactSummaryRail({
  ridesCompleted,
  weeklyGoal,
  ridesRemaining,
  streakCurrent,
  streakBest,
  currentWeight,
  goalWeight,
  projectedArrival,
}: CompactSummaryRailProps) {
  const poundsToGoal =
    currentWeight !== null && goalWeight !== null
      ? Math.round((currentWeight - goalWeight) * 10) / 10
      : null;

  return (
    <section className="grid h-full min-h-0 grid-cols-1 gap-3 xl:grid-cols-2">
      <div className="flex flex-col justify-between gap-2 bg-surface-mid p-4">
        <div>
          <p className="label-panel text-primary">This Week</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-lexend text-4xl font-bold italic leading-none text-on-surface">
              {ridesCompleted}
            </span>
            <span className="pb-1 text-sm text-on-muted">/ {weeklyGoal} rides</span>
          </div>
        </div>
        <p className="text-sm leading-6 text-on-muted">
          {ridesRemaining === 0
            ? 'Plan complete.'
            : `${ridesRemaining} ride${ridesRemaining !== 1 ? 's' : ''} still required.`}
        </p>
      </div>

      <div className="flex flex-col justify-between gap-2 bg-surface-mid p-4">
        <div>
          <p className="label-panel text-secondary">Streak</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-lexend text-4xl font-bold italic leading-none text-on-surface">
              {streakCurrent}
            </span>
            <span className="pb-1 text-sm text-on-muted">current</span>
          </div>
        </div>
        <p className="text-sm leading-6 text-on-muted">Best run: {streakBest} weeks.</p>
      </div>

      <div className="flex flex-col justify-between gap-2 bg-surface-mid p-4">
        <div>
          <p className="label-panel text-on-surface">Weight</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-lexend text-4xl font-bold italic leading-none text-on-surface">
              {currentWeight ?? '—'}
            </span>
            <span className="pb-1 text-sm text-on-muted">lbs</span>
          </div>
        </div>
        <p className="text-sm leading-6 text-on-muted">
          {poundsToGoal === null
            ? 'Log weight entries to project the goal line.'
            : poundsToGoal <= 0
            ? 'Goal weight reached. Hold the standard.'
            : `${poundsToGoal} lbs to goal${
                projectedArrival ? ` · ${formatDate(projectedArrival)}` : ''
              }`}
        </p>
      </div>

      <div className="flex flex-col justify-between gap-2 bg-surface-bright p-4">
        <div>
          <p className="label-panel text-primary">Coach Pressure</p>
          <p className="mt-2 font-lexend text-lg font-bold italic text-on-surface">
            Win the week.
          </p>
        </div>
        <p className="text-sm leading-6 text-on-muted">{ridesMessage(ridesRemaining)}</p>
      </div>
    </section>
  );
}
