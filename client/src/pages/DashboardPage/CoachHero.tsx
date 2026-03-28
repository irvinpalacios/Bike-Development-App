import type { CoachSnapshot } from '../../api/dashboard';

interface CoachHeroProps {
  coach: CoachSnapshot;
}

export function CoachHero({ coach }: CoachHeroProps) {
  const progressPct = Math.max(
    0,
    Math.min(100, Math.round((coach.transformation_day / coach.transformation_total_days) * 100))
  );
  const daysRemaining = Math.max(0, coach.transformation_total_days - coach.transformation_day);

  return (
    <section className="relative h-full overflow-hidden rounded-t-none rounded-b-2xl bg-surface-mid p-5">
      <div className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-primary/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-24 w-24 bg-secondary/10 blur-2xl" />

      <div className="relative grid h-full min-h-0 grid-cols-12 gap-4">
        <div className="col-span-12 flex min-h-0 flex-col justify-between gap-4 xl:col-span-8">
          <div>
            <p className="label-panel mb-2 text-primary">Coach Command</p>
            <h2 className="max-w-3xl font-lexend text-3xl font-bold italic leading-tight text-on-surface xl:text-4xl">
              {coach.headline}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-on-muted">{coach.next_action}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="bg-surface-high p-3">
              <p className="label-panel">Mode</p>
              <p className="mt-2 font-lexend text-lg font-bold italic text-on-surface">
                Direct Coach
              </p>
              <p className="mt-1 text-xs leading-5 text-on-muted">
                The dashboard is grouped to tell you what to attack, not just what happened.
              </p>
            </div>

            <div className="bg-surface-high p-3">
              <p className="label-panel">Block Pressure</p>
              <p className="mt-2 font-lexend text-lg font-bold italic text-on-surface">
                {daysRemaining} days left
              </p>
              <p className="mt-1 text-xs leading-5 text-on-muted">
                Every tab measures whether the current block is actually moving.
              </p>
            </div>
          </div>
        </div>

        <div className="col-span-12 flex min-h-0 flex-col justify-between gap-4 bg-surface-high p-4 xl:col-span-4">
          <div>
            <p className="label-panel">12-Week Block</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="font-lexend text-5xl font-bold italic leading-none text-primary">
                {coach.transformation_day}
              </span>
              <span className="pb-1 text-sm text-on-muted">
                / {coach.transformation_total_days}
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-on-muted">
              Day count resets the framing. This block only wins if the next few weeks hold.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="h-2 w-full overflow-hidden bg-surface-mid">
              <div
                className="h-full bg-[linear-gradient(90deg,#FF5D23,#CCFF00)] shadow-glow-primary"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-on-muted">
              <span>Transformation pace</span>
              <span>{progressPct}% through the block</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
