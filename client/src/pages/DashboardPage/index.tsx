import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getDashboardBests,
  getDashboardCoach,
  getDashboardSummary,
  getDashboardZones,
} from '../../api/dashboard';
import { getUser } from '../../api/user';
import { Spinner } from '../../components/Spinner';
import { useNotificationNudge } from '../../hooks/useNotificationNudge';
import { CoachForecastGrid } from './CoachForecastGrid';
import { CoachHero } from './CoachHero';
import { CompactSummaryRail } from './CompactSummaryRail';
import { DashboardTabs, type DashboardTab } from './DashboardTabs';
import { HRZoneChart } from './HRZoneChart';
import { PastSelfPanel } from './PastSelfPanel';
import { PersonalBestsWall } from './PersonalBestsWall';
import { RecentRidesList } from './RecentRidesList';
import { TrendAlertsPanel } from './TrendAlertsPanel';
import { WeeklyMissionBoard } from './WeeklyMissionBoard';

function PanelShell({
  title,
  subtitle,
  children,
  className = '',
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex h-full min-h-0 flex-col rounded-t-none rounded-b-2xl bg-surface-mid p-5 ${className}`}
    >
      <div className="mb-4">
        <h2 className="label-panel mb-2">{title}</h2>
        <p className="text-sm text-on-muted">{subtitle}</p>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}

function PanelLoading() {
  return (
    <div className="flex h-full items-center gap-2 text-sm text-on-muted">
      <Spinner size="sm" /> Loading panel...
    </div>
  );
}

export function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('focus');

  const { data: coach, isLoading: coachLoading } = useQuery({
    queryKey: ['dashboard', 'coach'],
    queryFn: getDashboardCoach,
    retry: false,
  });

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: getDashboardSummary,
    retry: false,
  });

  const { data: zones } = useQuery({
    queryKey: ['dashboard', 'zones'],
    queryFn: getDashboardZones,
  });

  const { data: bests } = useQuery({
    queryKey: ['dashboard', 'bests'],
    queryFn: getDashboardBests,
  });

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
    retry: false,
  });

  useNotificationNudge(summary, user);

  if (summaryError) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 p-16 text-center">
        <div className="h-1 w-12 rounded-full bg-primary" />
        <h2 className="font-lexend text-2xl font-bold italic text-on-surface">
          Welcome to Bike Tracker
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-on-muted">
          Head to <span className="font-semibold text-primary">Settings</span> to create
          your profile, then add a bike in{' '}
          <span className="font-semibold text-primary">Equipment</span> before logging your
          first ride.
        </p>
      </div>
    );
  }

  if (summaryLoading || !summary || coachLoading || !coach) {
    return (
      <div className="flex items-center gap-2.5 p-8 text-sm text-on-muted">
        <Spinner size="sm" /> Loading dashboard...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-5 lg:p-6 xl:h-full xl:overflow-hidden xl:p-7">

      {/* ── Page header — editorial label + massive heading + tabs row ── */}
      <div className="animate-fade-up shrink-0 flex flex-col gap-4 border-b border-surface-mid pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          {/* Section label — small caps, lime accent bar */}
          <div className="mb-2 flex items-center gap-2">
            <div className="h-px w-6 bg-secondary" />
            <p className="label-panel text-secondary">Performance Overview</p>
          </div>
          {/* Hero heading — condensed, bold, athletic */}
          <h1 className="font-lexend text-4xl font-bold italic leading-none tracking-tight text-on-surface xl:text-5xl">
            Dashboard
          </h1>
        </div>

        {/* Tabs — right-aligned on xl, below heading on mobile */}
        <div className="animate-fade-up [animation-delay:50ms]">
          <DashboardTabs activeTab={activeTab} onChange={setActiveTab} />
        </div>
      </div>

      {/* Grid row 1 (auto height): CoachHero + ForecastGrid. Row 2 (1fr): tab panel. */}
      <div className="grid gap-4 xl:flex-1 xl:min-h-0 xl:grid-cols-12 xl:grid-rows-[auto_1fr]">
        <div className="animate-fade-up xl:col-span-7 [animation-delay:100ms]">
          <CoachHero coach={coach} />
        </div>

        <div className="animate-fade-up xl:col-span-5 [animation-delay:150ms]">
          <CoachForecastGrid
            weekly={coach.weekly_forecast}
            weight={coach.weight_forecast}
            fitness={coach.fitness_forecast}
            zone2={coach.zone2_forecast}
            compact
          />
        </div>

        {/* Tab panel occupies the full 1fr second row and scrolls internally on xl */}
        <div className="animate-fade-up xl:col-span-12 xl:min-h-0 xl:overflow-y-auto [animation-delay:200ms]">
          {activeTab === 'focus' && (
            <div className="grid gap-4 xl:h-full xl:grid-cols-12">
              <div className="xl:col-span-8 xl:min-h-0">
                <WeeklyMissionBoard missions={coach.missions} compact />
              </div>

              <div className="xl:col-span-4 xl:min-h-0">
                <CompactSummaryRail
                  ridesCompleted={summary.this_week.rides_completed}
                  weeklyGoal={summary.this_week.weekly_goal}
                  ridesRemaining={summary.this_week.rides_remaining}
                  streakCurrent={summary.streak.current}
                  streakBest={summary.streak.best}
                  currentWeight={summary.weight_summary.current_weight}
                  goalWeight={summary.weight_summary.goal_weight}
                  projectedArrival={summary.weight_summary.projected_arrival}
                />
              </div>
            </div>
          )}

          {activeTab === 'trends' && (
            <div className="grid gap-4 xl:h-full xl:grid-cols-12">
              <div className="xl:col-span-7 xl:min-h-0">
                <PastSelfPanel comparisons={coach.comparisons} compact />
              </div>

              <div className="grid gap-4 xl:col-span-5 xl:min-h-0 xl:grid-rows-[minmax(0,1fr)_auto]">
                <PanelShell
                  title="HR Zone Breakdown"
                  subtitle="All-time distribution. Zone 2 needs to own the largest share of useful work."
                >
                  {zones ? <HRZoneChart zones={zones} /> : <PanelLoading />}
                </PanelShell>

                <TrendAlertsPanel alerts={coach.alerts} compact />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="grid gap-4 xl:h-full xl:grid-cols-12">
              <div className="xl:col-span-7 xl:min-h-0">
                <PanelShell
                  title="Personal Bests"
                  subtitle="Benchmarks worth defending. This is your past self on the board."
                >
                  {bests ? <PersonalBestsWall bests={bests} /> : <PanelLoading />}
                </PanelShell>
              </div>

              <div className="xl:col-span-5 xl:min-h-0">
                <PanelShell
                  title="Recent Rides"
                  subtitle="Latest work only. Use this tab to check recency, duration, and zone pattern quickly."
                >
                  <RecentRidesList rides={summary.recent_rides} />
                </PanelShell>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
