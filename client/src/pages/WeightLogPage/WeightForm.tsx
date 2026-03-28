import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createWeightLog, CreateWeightLogPayload } from '../../api/weight';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { getTodayLocalDate } from '../../utils/date';

function todayIso(): string {
  return getTodayLocalDate();
}

interface FormState {
  date: string;
  weight_lbs: string;
  notes: string;
}

const emptyForm = (): FormState => ({
  date: todayIso(),
  weight_lbs: '',
  notes: '',
});

export function WeightForm() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: CreateWeightLogPayload) => createWeightLog(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weight'] });
      setForm(emptyForm());
      setFormError(null);
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const set =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const weight = Number(form.weight_lbs);
    if (!form.weight_lbs || isNaN(weight) || weight <= 0) {
      setFormError('Enter a valid weight in lbs.');
      return;
    }

    mutation.mutate({
      date: form.date,
      weight_lbs: weight,
      notes: form.notes || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Date"
          type="date"
          required
          value={form.date}
          max={todayIso()}
          onChange={set('date')}
        />
        <Input
          label="Weight (lbs)"
          type="number"
          required
          min={50}
          max={600}
          step={0.1}
          placeholder="185.5"
          value={form.weight_lbs}
          onChange={set('weight_lbs')}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="label-panel">Notes</label>
        <textarea
          rows={2}
          placeholder="e.g. morning, post-ride…"
          value={form.notes}
          onChange={set('notes')}
          className={[
            'bg-surface-high text-on-surface text-sm px-3 py-2 rounded-none',
            'border border-white/[0.12]',
            'focus:outline-none focus:border-primary focus:shadow-glow-primary-focus',
            'placeholder-on-muted/50 resize-none transition-all duration-150',
            '[color-scheme:dark]',
          ].join(' ')}
        />
      </div>

      {formError && (
        <p className="bg-rose-500/10 border border-rose-500/20 px-3 py-2 text-sm text-rose-400">
          {formError}
        </p>
      )}

      <Button type="submit" loading={mutation.isPending}>
        Log Weight
      </Button>

      {mutation.isSuccess && (
        <p className="text-center text-sm text-secondary">Weight logged!</p>
      )}
    </form>
  );
}
