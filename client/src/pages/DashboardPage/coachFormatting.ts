export function formatIsoDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatSignedValue(value: number | null, digits = 1): string {
  if (value === null) {
    return '—';
  }

  const rounded = Number(value.toFixed(digits));
  return `${rounded > 0 ? '+' : ''}${rounded}`;
}

export function formatMetricValue(
  value: number | null,
  unit: string,
  digits = 1
): string {
  if (value === null) {
    return '—';
  }

  return `${Number(value.toFixed(digits))}${unit}`;
}
