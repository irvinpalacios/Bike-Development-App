import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bike, updateBike, deleteBike } from '../../api/bikes';
import { Button } from '../../components/Button';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPurchaseDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

// ── Stat pill — surface-bright tile ──────────────────────────────────────────

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center bg-surface-bright px-4 py-2.5">
      <span className="font-lexend text-lg font-bold italic text-on-surface">{value}</span>
      <span className="label-panel mt-0.5">{label}</span>
    </div>
  );
}

// ── BikeCard ──────────────────────────────────────────────────────────────────

interface BikeCardProps {
  bike: Bike;
}

export function BikeCard({ bike }: BikeCardProps) {
  const queryClient = useQueryClient();

  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(bike.maintenance_notes ?? '');
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (notes: string) =>
      updateBike(bike.id, { maintenance_notes: notes.trim() || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bikes'] });
      setEditingNotes(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteBike(bike.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bikes'] });
    },
  });

  function startEditNotes() {
    setNotesValue(bike.maintenance_notes ?? '');
    setEditingNotes(true);
    setTimeout(() => notesRef.current?.focus(), 0);
  }

  function cancelEditNotes() {
    setEditingNotes(false);
    setNotesValue(bike.maintenance_notes ?? '');
  }

  function saveNotes() {
    if (notesValue.trim() !== (bike.maintenance_notes ?? '').trim()) {
      updateMutation.mutate(notesValue);
    } else {
      setEditingNotes(false);
    }
  }

  // Type badge — road = primary, stationary = tertiary
  const typeBadge =
    bike.type === 'road'
      ? 'bg-primary/15 text-primary'
      : 'bg-tertiary/15 text-tertiary';

  return (
    <div className="flex flex-col gap-4 bg-surface-mid rounded-t-none rounded-b-2xl p-5">
      {/* ── Header: name + type badge ── */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-lexend text-lg font-bold italic text-on-surface">
              {bike.name}
            </h3>
            <span className={`px-2 py-0.5 text-xs font-semibold capitalize ${typeBadge}`}>
              {bike.type}
            </span>
          </div>
          {(bike.brand || bike.model) && (
            <p className="mt-0.5 text-sm text-on-muted">
              {[bike.brand, bike.model].filter(Boolean).join(' · ')}
            </p>
          )}
          {bike.purchase_date && (
            <p className="text-xs text-on-muted/60">
              Purchased {formatPurchaseDate(bike.purchase_date)}
            </p>
          )}
        </div>

        {/* Delete button / confirm */}
        {confirmDelete ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-on-muted">Remove bike?</span>
            <Button
              size="sm"
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              Yes
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmDelete(false)}
            >
              No
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setConfirmDelete(true)}
            className="shrink-0 text-rose-500 hover:text-rose-400"
          >
            Remove
          </Button>
        )}
      </div>

      {/* ── Stats ── */}
      <div className="flex gap-2">
        <StatPill
          label="Total Miles"
          value={bike.total_miles > 0 ? bike.total_miles.toFixed(1) : '0'}
        />
        <StatPill
          label="Total Rides"
          value={String(bike.total_rides)}
        />
      </div>

      {/* ── Maintenance notes — bg shift (surface-low), no border ── */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="label-panel">Maintenance Notes</span>
          {!editingNotes && (
            <button
              onClick={startEditNotes}
              className="text-xs text-primary hover:text-primary/80 transition-colors"
            >
              {bike.maintenance_notes ? 'Edit' : '+ Add notes'}
            </button>
          )}
        </div>

        {editingNotes ? (
          <div className="flex flex-col gap-2">
            <textarea
              ref={notesRef}
              rows={3}
              value={notesValue}
              onChange={(e) => setNotesValue(e.target.value)}
              placeholder="e.g. Replaced rear tire 2026-03-01. Chain lube every 200 miles."
              className={[
                'bg-surface-high text-on-surface text-sm px-3 py-2 rounded-none',
                'border border-white/[0.12]',
                'focus:outline-none focus:border-primary focus:shadow-glow-primary-focus',
                'placeholder-on-muted/50 resize-none transition-all duration-150',
                '[color-scheme:dark]',
              ].join(' ')}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                loading={updateMutation.isPending}
                onClick={saveNotes}
              >
                Save
              </Button>
              <Button size="sm" variant="ghost" onClick={cancelEditNotes}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p
            onClick={startEditNotes}
            className="cursor-pointer bg-surface-low px-3 py-2 text-sm text-on-muted hover:bg-surface-high min-h-[2.5rem] transition-colors duration-150"
            title="Click to edit"
          >
            {bike.maintenance_notes ?? (
              <span className="text-on-muted/40 italic">No notes yet — click to add.</span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
