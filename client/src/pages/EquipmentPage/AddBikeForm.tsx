import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBike, CreateBikePayload } from '../../api/bikes';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';

interface FormState {
  name: string;
  type: 'road' | 'stationary' | '';
  brand: string;
  model: string;
  purchase_date: string;
}

const emptyForm = (): FormState => ({
  name: '',
  type: '',
  brand: '',
  model: '',
  purchase_date: '',
});

const TYPE_OPTIONS = [
  { value: 'road', label: 'Road bike' },
  { value: 'stationary', label: 'Stationary bike' },
];

interface AddBikeFormProps {
  onCancel: () => void;
}

export function AddBikeForm({ onCancel }: AddBikeFormProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: CreateBikePayload) => createBike(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bikes'] });
      setForm(emptyForm());
      setFormError(null);
      onCancel();
    },
    onError: (err: Error) => setFormError(err.message),
  });

  const set =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!form.name.trim()) { setFormError('Bike name is required.'); return; }
    if (!form.type) { setFormError('Please select a bike type.'); return; }

    mutation.mutate({
      name: form.name.trim(),
      type: form.type,
      brand: form.brand.trim() || null,
      model: form.model.trim() || null,
      purchase_date: form.purchase_date || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Bike Name"
          required
          placeholder="e.g. Trek Domane"
          value={form.name}
          onChange={set('name')}
        />
        <Select
          label="Type"
          required
          value={form.type}
          onChange={set('type')}
          placeholder="Select type…"
          options={TYPE_OPTIONS}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Brand"
          placeholder="e.g. Trek"
          value={form.brand}
          onChange={set('brand')}
          hint="Optional"
        />
        <Input
          label="Model"
          placeholder="e.g. Domane AL 2"
          value={form.model}
          onChange={set('model')}
          hint="Optional"
        />
      </div>

      <div className="w-48">
        <Input
          label="Purchase Date"
          type="date"
          value={form.purchase_date}
          onChange={set('purchase_date')}
          hint="Optional"
        />
      </div>

      {formError && (
        <p className="bg-rose-500/10 border border-rose-500/20 px-3 py-2 text-sm text-rose-400">
          {formError}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" loading={mutation.isPending}>
          Add Bike
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
