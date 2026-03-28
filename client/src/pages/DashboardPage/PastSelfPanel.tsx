import type { CoachComparison } from '../../api/dashboard';
import { formatMetricValue, formatSignedValue } from './coachFormatting';

interface PastSelfPanelProps {
  comparisons: CoachComparison[];
  compact?: boolean;
}

function trendClass(trend: CoachComparison['trend']): string {
  if (trend === 'up') {
    return 'text-secondary';
  }
  if (trend === 'down') {
    return 'text-primary';
  }
  if (trend === 'flat') {
    return 'text-amber-400';
  }
  return 'text-on-muted';
}

export function PastSelfPanel({
  comparisons,
  compact = false,
}: PastSelfPanelProps) {
  return (
    <section className="h-full rounded-t-none rounded-b-2xl bg-surface-mid p-5">
      <div className="mb-4">
        <h2 className="label-panel mb-2">Beat Your Past Self</h2>
        <p className="text-sm text-on-muted">
          Weekly volume, monthly Zone 2 share, and 12-week transformation pace all get
          measured against the version of you that came before.
        </p>
      </div>

      <div
        className={
          compact ? 'grid grid-cols-1 gap-3 xl:grid-cols-3' : 'grid grid-cols-1 gap-3 xl:grid-cols-3'
        }
      >
        {comparisons.map((comparison) => (
          <div key={comparison.id} className="flex flex-col gap-3 bg-surface-high p-4">
            <div>
              <p className="label-panel">{comparison.label}</p>
              <p className="mt-1 text-sm text-on-muted">{comparison.context}</p>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-lexend text-2xl font-bold italic text-on-surface">
                  {formatMetricValue(comparison.current_value, ` ${comparison.unit}`, 1)}
                </p>
                <p className="text-xs text-on-muted">Current</p>
              </div>
              <div className="text-right">
                <p className="font-lexend text-sm font-bold italic text-on-muted">
                  {formatMetricValue(comparison.previous_value, ` ${comparison.unit}`, 1)}
                </p>
                <p className="text-xs text-on-muted">Previous / expected</p>
              </div>
            </div>

            <p className={`text-sm font-semibold ${trendClass(comparison.trend)}`}>
              {formatSignedValue(comparison.delta, 1)} {comparison.unit}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
