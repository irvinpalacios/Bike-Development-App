import { RideFilters as FiltersState } from '../../api/rides';
import { Select } from '../../components/Select';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

interface RideFiltersProps {
  filters: FiltersState;
  onChange: (filters: FiltersState) => void;
}

const ZONE_OPTIONS = [
  { value: '', label: 'All zones' },
  { value: '1', label: 'Z1 Recovery' },
  { value: '2', label: 'Z2 Aerobic' },
  { value: '3', label: 'Z3 Tempo' },
  { value: '4', label: 'Z4 Threshold' },
  { value: '5', label: 'Z5 VO₂ Max' },
];

const BIKE_TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'road', label: 'Road' },
  { value: 'stationary', label: 'Stationary' },
];

export function RideFiltersBar({ filters, onChange }: RideFiltersProps) {
  function set<K extends keyof FiltersState>(key: K, value: FiltersState[K]) {
    onChange({ ...filters, [key]: value, page: 1 });
  }

  function clearFilters() {
    onChange({ page: 1, limit: 20 });
  }

  const hasActiveFilters =
    filters.bikeType || filters.from || filters.to || filters.zone !== undefined;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-36">
        <Select
          label="Type"
          value={filters.bikeType ?? ''}
          onChange={(e) =>
            set('bikeType', (e.target.value as 'road' | 'stationary') || undefined)
          }
          options={BIKE_TYPE_OPTIONS}
        />
      </div>

      <div className="w-40">
        <Input
          label="From"
          type="date"
          value={filters.from ?? ''}
          onChange={(e) => set('from', e.target.value || undefined)}
        />
      </div>

      <div className="w-40">
        <Input
          label="To"
          type="date"
          value={filters.to ?? ''}
          onChange={(e) => set('to', e.target.value || undefined)}
        />
      </div>

      <div className="w-40">
        <Select
          label="HR Zone"
          value={filters.zone !== undefined ? String(filters.zone) : ''}
          onChange={(e) =>
            set('zone', e.target.value ? Number(e.target.value) : undefined)
          }
          options={ZONE_OPTIONS}
        />
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="self-end mb-0.5">
          Clear filters
        </Button>
      )}
    </div>
  );
}
