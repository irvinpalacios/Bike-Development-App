import type { TrendAlert } from '../../api/dashboard';

interface TrendAlertsPanelProps {
  alerts: TrendAlert[];
  compact?: boolean;
}

function severityClasses(severity: TrendAlert['severity']): string {
  if (severity === 'good') {
    return 'bg-secondary/10 text-secondary';
  }
  if (severity === 'hard_push') {
    return 'bg-primary/12 text-primary';
  }
  return 'bg-amber-400/10 text-amber-400';
}

export function TrendAlertsPanel({ alerts, compact = false }: TrendAlertsPanelProps) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <section className="h-full rounded-t-none rounded-b-2xl bg-surface-mid p-5">
      <div className={compact ? 'mb-3' : 'mb-4'}>
        <h2 className="label-panel mb-2">Trend Alerts</h2>
        <p className="text-sm text-on-muted">
          The dashboard calls out what is strong, what is slipping, and where you need to
          push now.
        </p>
      </div>

      <div className={compact ? 'grid grid-cols-1 gap-2 xl:grid-cols-2' : 'flex flex-col gap-2'}>
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`flex flex-col gap-1 px-4 py-3 ${severityClasses(alert.severity)}`}
          >
            <p className="label-panel">{alert.title}</p>
            <p className="text-sm leading-6">{alert.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
