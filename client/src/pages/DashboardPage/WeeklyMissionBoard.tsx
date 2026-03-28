import type { WeeklyMission } from '../../api/dashboard';

interface WeeklyMissionBoardProps {
  missions: WeeklyMission[];
  compact?: boolean;
}

function statusAccent(status: WeeklyMission['status']): string {
  if (status === 'completed') {
    return 'text-secondary';
  }
  if (status === 'at_risk') {
    return 'text-primary';
  }
  return 'text-amber-400';
}

function statusLabel(status: WeeklyMission['status']): string {
  if (status === 'completed') return 'Complete';
  if (status === 'at_risk') return 'At Risk';
  return 'In Progress';
}

function progressWidth(mission: WeeklyMission): number {
  if (mission.current === null || mission.target === null || mission.target === 0) {
    return 0;
  }

  if (mission.direction === 'at_most') {
    const ratio = mission.current <= mission.target ? 1 : mission.target / mission.current;
    return Math.max(0, Math.min(100, Math.round(ratio * 100)));
  }

  return Math.max(0, Math.min(100, Math.round((mission.current / mission.target) * 100)));
}

function currentDisplay(mission: WeeklyMission): string {
  if (mission.current === null) {
    return 'Not started';
  }

  return `${mission.current}${mission.unit === '%' ? '%' : ` ${mission.unit}`}`;
}

function targetDisplay(mission: WeeklyMission): string {
  if (mission.target === null) {
    return '—';
  }

  return `${mission.target}${mission.unit === '%' ? '%' : ` ${mission.unit}`}`;
}

export function WeeklyMissionBoard({
  missions,
  compact = false,
}: WeeklyMissionBoardProps) {
  return (
    <section className="h-full rounded-t-none rounded-b-2xl bg-surface-mid p-5">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="label-panel mb-2">Weekly Missions</h2>
          <p className="text-sm text-on-muted">
            These are the three ways to win the week. Hit the plan, protect Zone 2, beat
            last week.
          </p>
        </div>
      </div>

      <div
        className={
          compact ? 'grid grid-cols-1 gap-3 xl:grid-cols-3' : 'grid grid-cols-1 gap-3 xl:grid-cols-3'
        }
      >
        {missions.map((mission) => (
          <div key={mission.id} className="flex flex-col gap-3 bg-surface-high p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="label-panel">{mission.title}</p>
                <p className="mt-2 text-sm leading-6 text-on-muted">{mission.description}</p>
              </div>
              <span className={`text-xs font-semibold uppercase tracking-wide ${statusAccent(mission.status)}`}>
                {statusLabel(mission.status)}
              </span>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-lexend text-2xl font-bold italic text-on-surface">
                  {currentDisplay(mission)}
                </p>
                <p className="text-xs text-on-muted">Current</p>
              </div>
              <div className="text-right">
                <p className="font-lexend text-sm font-bold italic text-on-muted">
                  {targetDisplay(mission)}
                </p>
                <p className="text-xs text-on-muted">Target</p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="h-1.5 overflow-hidden bg-surface-dim">
                <div
                  className={`h-full ${mission.status === 'completed' ? 'bg-secondary shadow-glow-secondary' : mission.status === 'at_risk' ? 'bg-primary shadow-glow-primary' : 'bg-amber-400'}`}
                  style={{ width: `${progressWidth(mission)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
