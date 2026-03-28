import type {
  FitnessForecast,
  WeeklyForecast,
  WeightForecast,
  Zone2Forecast,
} from '../../api/dashboard';
import { formatIsoDate, formatMetricValue, formatSignedValue } from './coachFormatting';

interface CoachForecastGridProps {
  weekly: WeeklyForecast;
  weight: WeightForecast;
  fitness: FitnessForecast;
  zone2: Zone2Forecast;
  compact?: boolean;
}

function statusTone(status: string): string {
  if (
    status === 'on_track' ||
    status === 'improving' ||
    status === 'increasing' ||
    status === 'projecting' ||
    status === 'goal_reached'
  ) {
    return 'text-secondary';
  }

  if (status === 'tight' || status === 'flat') {
    return 'text-amber-400';
  }

  if (status === 'at_risk' || status === 'regressing' || status === 'slipping' || status === 'stalling') {
    return 'text-primary';
  }

  return 'text-on-muted';
}

function ForecastCard({
  eyebrow,
  headline,
  detail,
  accent,
  secondary,
}: {
  eyebrow: string;
  headline: string;
  detail: string;
  accent: string;
  secondary?: string;
}) {
  return (
    <div className="flex flex-col gap-2 bg-surface-mid p-4">
      <p className="label-panel">{eyebrow}</p>
      <p className={`font-lexend text-xl font-bold italic ${accent}`}>{headline}</p>
      {secondary && <p className="text-xs text-on-surface">{secondary}</p>}
      <p className="text-xs leading-5 text-on-muted">{detail}</p>
    </div>
  );
}

export function CoachForecastGrid({
  weekly,
  weight,
  fitness,
  zone2,
  compact = false,
}: CoachForecastGridProps) {
  return (
    <section
      className={
        compact
          ? 'grid h-full grid-cols-1 gap-3 sm:grid-cols-2'
          : 'grid grid-cols-1 gap-4 xl:grid-cols-4'
      }
    >
      <ForecastCard
        eyebrow="Weekly Ride Success"
        headline={weekly.label}
        secondary={`${weekly.rides_completed}/${weekly.weekly_goal} rides · ${weekly.remaining_preferred_ride_days} ride days left`}
        detail={weekly.detail}
        accent={statusTone(weekly.status)}
      />

      <ForecastCard
        eyebrow="Weight Goal Date"
        headline={
          weight.projected_goal_date ? formatIsoDate(weight.projected_goal_date) : weight.label
        }
        secondary={
          weight.pounds_to_goal !== null
            ? `${formatMetricValue(weight.pounds_to_goal, ' lbs', 1)} to goal`
            : undefined
        }
        detail={weight.detail}
        accent={statusTone(weight.status)}
      />

      <ForecastCard
        eyebrow="Fitness Improvement"
        headline={
          fitness.delta_bpm !== null
            ? `${formatSignedValue(fitness.delta_bpm, 1)} bpm`
            : fitness.label
        }
        secondary={
          fitness.recent_avg_hr !== null && fitness.prior_avg_hr !== null
            ? `${fitness.recent_avg_hr} bpm now vs ${fitness.prior_avg_hr} bpm before`
            : undefined
        }
        detail={fitness.detail}
        accent={statusTone(fitness.status)}
      />

      <ForecastCard
        eyebrow="Zone 2 Progress"
        headline={
          zone2.delta_points !== null
            ? `${formatSignedValue(zone2.delta_points, 1)} pts`
            : zone2.label
        }
        secondary={
          zone2.recent_share !== null && zone2.prior_share !== null
            ? `${zone2.recent_share}% now vs ${zone2.prior_share}% before`
            : undefined
        }
        detail={zone2.detail}
        accent={statusTone(zone2.status)}
      />
    </section>
  );
}
