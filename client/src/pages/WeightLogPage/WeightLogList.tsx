import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getWeightLogs, deleteWeightLog, WeightRange, WeightLog } from '../../api/weight';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const RANGE_TABS: { label: string; value: WeightRange }[] = [
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
  { label: '90d', value: '90d' },
  { label: 'All', value: 'all' },
];

// ── Component ─────────────────────────────────────────────────────────────────

interface WeightLogListProps {
  externalRange?: WeightRange;
}

export function WeightLogList({ externalRange }: WeightLogListProps) {
  const queryClient = useQueryClient();
  const [internalRange, setInternalRange] = useState<WeightRange>('30d');
  const range = externalRange ?? internalRange;
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const { data: entries, isLoading, isError } = useQuery({
    queryKey: ['weight', range],
    queryFn: () => getWeightLogs(range),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteWeightLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weight'] });
      setConfirmDeleteId(null);
    },
  });

  const changeOverRange =
    entries && entries.length >= 2
      ? Math.round((entries[entries.length - 1].weight_lbs - entries[0].weight_lbs) * 10) / 10
      : null;

  return (
    // xl: grows to fill remaining container height; table area is the only section that scrolls
    <div className="flex flex-col gap-4 xl:flex-1 xl:min-h-0">
      {/* Range tabs — hidden when controlled by parent */}
      {!externalRange && (
        <div className="flex gap-0.5 bg-surface-high p-1 w-fit">
          {RANGE_TABS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setInternalRange(value)}
              className={[
                'px-3 py-1.5 text-xs font-semibold font-jakarta transition-colors duration-150',
                range === value
                  ? 'bg-surface-bright text-on-surface'
                  : 'text-on-muted hover:text-on-surface',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Summary stat */}
      {changeOverRange !== null && (
        <p className="text-sm text-on-muted">
          Change over period:{' '}
          <span className={`font-lexend italic font-bold ${
            changeOverRange < 0 ? 'text-secondary' : changeOverRange > 0 ? 'text-primary' : 'text-on-surface'
          }`}>
            {changeOverRange > 0 ? '+' : ''}{changeOverRange} lbs
          </span>
        </p>
      )}

      {isLoading && (
        <div className="flex items-center gap-2 py-6 text-sm text-on-muted">
          <Spinner size="sm" /> Loading entries…
        </div>
      )}

      {isError && (
        <p className="py-4 text-sm text-rose-400">
          Failed to load weight log. Make sure the server is running.
        </p>
      )}

      {!isLoading && !isError && entries?.length === 0 && (
        <p className="py-8 text-center text-sm text-on-muted">
          No entries for this period. Log your weight using the form above.
        </p>
      )}

      {entries && entries.length > 0 && (
        // xl: bounded scroll region — grows to fill remaining container height
        <div className="overflow-x-auto xl:min-h-0 xl:flex-1 xl:overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-surface-high">
              <tr>
                {['Date', 'Weight', 'Change', 'Notes', ''].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left label-panel whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...entries].reverse().map((entry: WeightLog, idx: number, arr: WeightLog[]) => {
                const prevEntry = arr[idx + 1];
                const change =
                  prevEntry != null
                    ? Math.round((entry.weight_lbs - prevEntry.weight_lbs) * 10) / 10
                    : null;

                return (
                  <tr
                    key={entry.id}
                    className={idx % 2 === 0 ? 'bg-transparent' : 'bg-surface-high/30'}
                  >
                    <td className="whitespace-nowrap px-3 py-3 text-on-muted">
                      {formatDate(entry.date)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-lexend italic font-bold text-on-surface">
                      {entry.weight_lbs} lbs
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {change !== null ? (
                        <span className={`text-sm font-semibold ${
                          change < 0 ? 'text-secondary' : change > 0 ? 'text-primary' : 'text-on-muted'
                        }`}>
                          {change > 0 ? '+' : ''}{change} lbs
                        </span>
                      ) : (
                        <span className="text-on-muted/40">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-on-muted">{entry.notes ?? '—'}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {confirmDeleteId === entry.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-on-muted">Delete?</span>
                          <Button
                            size="sm"
                            variant="danger"
                            loading={deleteMutation.isPending}
                            onClick={() => deleteMutation.mutate(entry.id)}
                          >
                            Yes
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            No
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          className="text-rose-500 hover:text-rose-400"
                        >
                          Delete
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
