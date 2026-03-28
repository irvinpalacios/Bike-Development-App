import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getUser, updateUser, UpdateUserPayload } from '../../api/user';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Spinner } from '../../components/Spinner';
import { RideDaySelector, DayKey } from './RideDaySelector';

// ── Form state ────────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  age: string;
  weight_lbs: string;
  goal_weight: string;
  weekly_goal: string;
  ride_days: DayKey[];
}

function userToForm(user: {
  name: string;
  age: number;
  weight_lbs: number;
  goal_weight: number;
  weekly_goal: number;
  ride_days: string[];
}): FormState {
  return {
    name: user.name,
    age: String(user.age),
    weight_lbs: String(user.weight_lbs),
    goal_weight: String(user.goal_weight),
    weekly_goal: String(user.weekly_goal),
    ride_days: user.ride_days as DayKey[],
  };
}

const blankForm = (): FormState => ({
  name: '',
  age: '',
  weight_lbs: '',
  goal_weight: '',
  weekly_goal: '3',
  ride_days: ['mon', 'wed', 'fri'],
});

// ── Section wrapper — bg shift instead of border-b ────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="bg-surface-high px-3 py-2">
        <h2 className="label-panel">{title}</h2>
      </div>
      <div className="flex flex-col gap-4 px-1">{children}</div>
    </section>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export function SettingsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(blankForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
    retry: false,
  });

  useEffect(() => {
    if (user) setForm(userToForm(user));
  }, [user]);

  const mutation = useMutation({
    mutationFn: (payload: UpdateUserPayload) => updateUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      setFormError(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (err: Error) => setFormError(err.message),
  });

  const set =
    (field: keyof Omit<FormState, 'ride_days'>) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaved(false);

    if (!form.name.trim()) { setFormError('Name is required.'); return; }

    const age = Number(form.age);
    if (!form.age || isNaN(age) || age < 10 || age > 100) {
      setFormError('Age must be between 10 and 100.'); return;
    }

    const weight = Number(form.weight_lbs);
    if (!form.weight_lbs || isNaN(weight) || weight < 50 || weight > 600) {
      setFormError('Weight must be between 50 and 600 lbs.'); return;
    }

    const goal = Number(form.goal_weight);
    if (!form.goal_weight || isNaN(goal) || goal < 50 || goal > 600) {
      setFormError('Goal weight must be between 50 and 600 lbs.'); return;
    }

    const weeklyGoal = Number(form.weekly_goal);
    if (!form.weekly_goal || isNaN(weeklyGoal) || weeklyGoal < 1 || weeklyGoal > 14) {
      setFormError('Weekly goal must be between 1 and 14 rides.'); return;
    }

    if (form.ride_days.length === 0) {
      setFormError('Select at least one preferred ride day.'); return;
    }

    mutation.mutate({
      name: form.name.trim(),
      age,
      weight_lbs: weight,
      goal_weight: goal,
      weekly_goal: weeklyGoal,
      ride_days: form.ride_days,
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 p-8 text-sm text-on-muted">
        <Spinner size="sm" /> Loading profile…
      </div>
    );
  }

  const isFirstTime = !user;

  return (
    <div className="flex flex-col gap-6 p-8 xl:h-full xl:overflow-y-auto">
      {/* Page header */}
      <div>
        <h1 className="font-lexend text-3xl font-bold italic text-on-surface tracking-tight">
          Settings
        </h1>
        <p className="mt-1 text-sm text-on-muted">
          {isFirstTime
            ? 'Set up your profile to start tracking rides and weight.'
            : 'Update your profile and riding preferences.'}
        </p>
      </div>

      {/* First-time setup banner — primary accent */}
      {isFirstTime && (
        <div className="bg-primary/10 border border-primary/20 px-4 py-3 text-sm text-primary">
          <strong className="font-semibold">Welcome!</strong> Fill in your profile below before
          logging rides or weight entries.
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-lg">
        <Section title="Personal Info">
          <Input
            label="Name"
            required
            placeholder="Your name"
            value={form.name}
            onChange={set('name')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Age"
              type="number"
              required
              min={10}
              max={100}
              placeholder="35"
              value={form.age}
              onChange={set('age')}
              hint="Used to calculate max HR"
            />
            <Input
              label="Current Weight (lbs)"
              type="number"
              required
              min={50}
              max={600}
              step={0.1}
              placeholder="185"
              value={form.weight_lbs}
              onChange={set('weight_lbs')}
            />
          </div>
        </Section>

        <Section title="Goals">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Goal Weight (lbs)"
              type="number"
              required
              min={50}
              max={600}
              step={0.1}
              placeholder="165"
              value={form.goal_weight}
              onChange={set('goal_weight')}
            />
            <Input
              label="Weekly Ride Goal"
              type="number"
              required
              min={1}
              max={14}
              placeholder="3"
              value={form.weekly_goal}
              onChange={set('weekly_goal')}
              hint="Rides per week"
            />
          </div>
        </Section>

        <Section title="Ride Schedule">
          <RideDaySelector
            selected={form.ride_days}
            onChange={(days) => setForm((prev) => ({ ...prev, ride_days: days }))}
          />
        </Section>

        {/* Feedback */}
        {formError && (
          <p className="bg-rose-500/10 border border-rose-500/20 px-3 py-2 text-sm text-rose-400">
            {formError}
          </p>
        )}
        {saved && (
          <p className="bg-secondary/10 border border-secondary/20 px-3 py-2 text-sm text-secondary">
            Profile saved successfully.
          </p>
        )}

        <div>
          <Button type="submit" loading={mutation.isPending} size="lg">
            {isFirstTime ? 'Create Profile' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
