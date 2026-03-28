import { Request, Response, Router } from 'express';
import { getDb } from '../db/database';
import {
  CoachComparison,
  CoachSnapshot,
  DashboardSummary,
  FitnessForecast,
  PersonalBests,
  RideRow,
  RideWithBikeName,
  TrendAlert,
  UserRow,
  WeightForecast,
  WeightLogRow,
  WeeklyForecast,
  WeeklyMission,
  Zone2Forecast,
  ZoneDistribution,
} from '../types';
import { formatLocalDate, getTodayLocalDate } from '../utils/date';
import { HR_ZONE_NAMES } from '../utils/hrZone';
import { calculateStreak, currentWeekMonday } from '../utils/streak';

export const dashboardRouter = Router();

const ONE_DAY_MS = 86_400_000;
const RECENT_WINDOW_DAYS = 28;
const TRANSFORMATION_TOTAL_DAYS = 84;
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

function roundToOne(value: number): number {
  return Math.round(value * 10) / 10;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function average(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  return roundToOne(sum(values) / values.length);
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return formatLocalDate(date);
}

function daysBetween(start: string, end: string): number {
  const startMs = new Date(start + 'T00:00:00').getTime();
  const endMs = new Date(end + 'T00:00:00').getTime();
  return Math.max(0, Math.floor((endMs - startMs) / ONE_DAY_MS));
}

function getDayKey(dateStr: string): string {
  return DAY_KEYS[new Date(dateStr + 'T00:00:00').getDay()];
}

function parseRideDays(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((day) => typeof day === 'string') : [];
  } catch {
    return [];
  }
}

function getRemainingPreferredRideDays(rideDays: string[], today: string): number {
  const weekEndExclusive = addDays(currentWeekMonday(), 7);
  let cursor = today;
  let count = 0;

  while (cursor < weekEndExclusive) {
    if (rideDays.includes(getDayKey(cursor))) {
      count += 1;
    }
    cursor = addDays(cursor, 1);
  }

  return count;
}

function ridesInRange(rides: RideRow[], start: string, endExclusive: string): RideRow[] {
  return rides.filter((ride) => ride.date >= start && ride.date < endExclusive);
}

function weightLogsInRange(
  weightLogs: WeightLogRow[],
  start: string,
  endExclusive: string
): WeightLogRow[] {
  return weightLogs.filter((entry) => entry.date >= start && entry.date < endExclusive);
}

function getZone2Share(rides: RideRow[]): number | null {
  const totalMinutes = sum(rides.map((ride) => ride.duration_minutes));
  if (totalMinutes === 0) {
    return null;
  }

  const zone2Minutes = sum(
    rides.filter((ride) => ride.hr_zone === 2).map((ride) => ride.duration_minutes)
  );

  return roundToOne((zone2Minutes / totalMinutes) * 100);
}

function getWeightOnOrNearDate(
  weightLogs: WeightLogRow[],
  date: string
): WeightLogRow | undefined {
  const atOrBefore = [...weightLogs]
    .filter((entry) => entry.date <= date)
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  if (atOrBefore) {
    return atOrBefore;
  }

  return [...weightLogs]
    .filter((entry) => entry.date >= date)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

function getCurrentTransformationBlockStart(userCreatedAt: string, today: string): string {
  const accountStart = userCreatedAt.slice(0, 10);
  const elapsedDays = daysBetween(accountStart, today);
  const blockIndex = Math.floor(elapsedDays / TRANSFORMATION_TOTAL_DAYS);
  return addDays(accountStart, blockIndex * TRANSFORMATION_TOTAL_DAYS);
}

function getComparisonTrend(
  delta: number | null,
  threshold = 0.5
): 'up' | 'down' | 'flat' | 'insufficient_data' {
  if (delta === null) {
    return 'insufficient_data';
  }
  if (delta > threshold) {
    return 'up';
  }
  if (delta < -threshold) {
    return 'down';
  }
  return 'flat';
}

// Uses least-squares linear regression on all provided weight log points
// to estimate the date when the user will reach their goal weight.
function projectGoalDate(
  currentWeight: number,
  goalWeight: number,
  logs: { date: string; weight_lbs: number }[]
): string | null {
  if (logs.length < 2) return null;
  if (currentWeight <= goalWeight) return null;

  const origin = new Date(logs[0].date + 'T00:00:00').getTime();
  const points = logs.map((entry) => ({
    x: (new Date(entry.date + 'T00:00:00').getTime() - origin) / ONE_DAY_MS,
    y: entry.weight_lbs,
  }));

  const n = points.length;
  const sumX = points.reduce((total, point) => total + point.x, 0);
  const sumY = points.reduce((total, point) => total + point.y, 0);
  const sumXY = points.reduce((total, point) => total + point.x * point.y, 0);
  const sumX2 = points.reduce((total, point) => total + point.x * point.x, 0);

  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) return null;

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  if (slope >= 0) return null;

  const daysToGoal = (goalWeight - intercept) / slope;
  const goalMs = new Date(logs[0].date + 'T00:00:00').getTime() + daysToGoal * ONE_DAY_MS;
  return formatLocalDate(new Date(goalMs));
}

function buildWeeklyForecast(
  ridesCompleted: number,
  weeklyGoal: number,
  remainingPreferredRideDays: number
): WeeklyForecast {
  const ridesRemaining = Math.max(0, weeklyGoal - ridesCompleted);

  if (ridesRemaining === 0) {
    return {
      status: 'on_track',
      label: 'Weekly goal secured',
      detail: 'You already have enough rides logged to hit the weekly plan.',
      rides_completed: ridesCompleted,
      weekly_goal: weeklyGoal,
      rides_remaining: ridesRemaining,
      remaining_preferred_ride_days: remainingPreferredRideDays,
    };
  }

  if (remainingPreferredRideDays < ridesRemaining) {
    return {
      status: 'at_risk',
      label: 'Behind weekly pace',
      detail: `You need ${ridesRemaining} more ride${ridesRemaining !== 1 ? 's' : ''} with only ${remainingPreferredRideDays} preferred ride day${remainingPreferredRideDays !== 1 ? 's' : ''} left.`,
      rides_completed: ridesCompleted,
      weekly_goal: weeklyGoal,
      rides_remaining: ridesRemaining,
      remaining_preferred_ride_days: remainingPreferredRideDays,
    };
  }

  if (remainingPreferredRideDays === ridesRemaining) {
    return {
      status: 'tight',
      label: 'No room to drift',
      detail: 'You can still hit the week, but every remaining ride day now matters.',
      rides_completed: ridesCompleted,
      weekly_goal: weeklyGoal,
      rides_remaining: ridesRemaining,
      remaining_preferred_ride_days: remainingPreferredRideDays,
    };
  }

  return {
    status: 'on_track',
    label: 'Weekly plan is alive',
    detail: `You need ${ridesRemaining} more ride${ridesRemaining !== 1 ? 's' : ''} and still have enough preferred ride days left.`,
    rides_completed: ridesCompleted,
    weekly_goal: weeklyGoal,
    rides_remaining: ridesRemaining,
    remaining_preferred_ride_days: remainingPreferredRideDays,
  };
}

function buildWeightForecast(
  currentWeight: number | null,
  goalWeight: number,
  projectedGoalDate: string | null,
  recentWeightChange: number | null
): WeightForecast {
  if (currentWeight === null) {
    return {
      status: 'insufficient_data',
      label: 'Weight forecast unavailable',
      detail: 'Log more weight entries to unlock a reliable goal-date trend.',
      projected_goal_date: null,
      pounds_to_goal: null,
      recent_change_lbs: null,
    };
  }

  const poundsToGoal = roundToOne(Math.max(0, currentWeight - goalWeight));

  if (currentWeight <= goalWeight) {
    return {
      status: 'goal_reached',
      label: 'Goal weight reached',
      detail: 'You are already at or below the target weight.',
      projected_goal_date: projectedGoalDate,
      pounds_to_goal: 0,
      recent_change_lbs: recentWeightChange,
    };
  }

  if (projectedGoalDate) {
    return {
      status: 'projecting',
      label: `Goal date trending to ${projectedGoalDate}`,
      detail:
        recentWeightChange !== null && recentWeightChange < 0
          ? `${Math.abs(recentWeightChange)} lbs down over the recent window.`
          : 'Trend line is still projecting a goal date, but recent momentum is soft.',
      projected_goal_date: projectedGoalDate,
      pounds_to_goal: poundsToGoal,
      recent_change_lbs: recentWeightChange,
    };
  }

  return {
    status: 'stalling',
    label: 'Weight trend is stalling',
    detail:
      recentWeightChange !== null
        ? `Recent change is ${recentWeightChange > 0 ? '+' : ''}${recentWeightChange} lbs, so the model cannot project a goal date yet.`
        : 'There is not enough downward trend yet to project a goal date.',
    projected_goal_date: null,
    pounds_to_goal: poundsToGoal,
    recent_change_lbs: recentWeightChange,
  };
}

function buildFitnessForecast(
  recentComparableRides: RideRow[],
  priorComparableRides: RideRow[]
): FitnessForecast {
  const recentAvgHr = average(recentComparableRides.map((ride) => ride.avg_hr));
  const priorAvgHr = average(priorComparableRides.map((ride) => ride.avg_hr));

  if (recentAvgHr === null || priorAvgHr === null) {
    return {
      status: 'insufficient_data',
      label: 'Aerobic efficiency needs more data',
      detail: 'Log more rides at 30+ minutes to measure whether your engine is improving.',
      recent_avg_hr: recentAvgHr,
      prior_avg_hr: priorAvgHr,
      delta_bpm: null,
      comparable_ride_count: recentComparableRides.length,
    };
  }

  const deltaBpm = roundToOne(priorAvgHr - recentAvgHr);

  if (deltaBpm >= 3) {
    return {
      status: 'improving',
      label: 'Aerobic efficiency is improving',
      detail: `Recent comparable rides are averaging ${recentAvgHr} bpm versus ${priorAvgHr} bpm in the prior window.`,
      recent_avg_hr: recentAvgHr,
      prior_avg_hr: priorAvgHr,
      delta_bpm: deltaBpm,
      comparable_ride_count: recentComparableRides.length,
    };
  }

  if (deltaBpm <= -3) {
    return {
      status: 'regressing',
      label: 'Aerobic efficiency is slipping',
      detail: `Recent comparable rides are averaging ${recentAvgHr} bpm versus ${priorAvgHr} bpm before.`,
      recent_avg_hr: recentAvgHr,
      prior_avg_hr: priorAvgHr,
      delta_bpm: deltaBpm,
      comparable_ride_count: recentComparableRides.length,
    };
  }

  return {
    status: 'flat',
    label: 'Aerobic efficiency is flat',
    detail: `Comparable rides are holding steady at roughly ${recentAvgHr} bpm.`,
    recent_avg_hr: recentAvgHr,
    prior_avg_hr: priorAvgHr,
    delta_bpm: deltaBpm,
    comparable_ride_count: recentComparableRides.length,
  };
}

function buildZone2Forecast(recentRides: RideRow[], priorRides: RideRow[]): Zone2Forecast {
  const recentShare = getZone2Share(recentRides);
  const priorShare = getZone2Share(priorRides);

  if (recentShare === null || priorShare === null) {
    return {
      status: 'insufficient_data',
      label: 'Zone 2 trend needs more ride time',
      detail: 'Log more ride minutes before reading a Zone 2 trend.',
      recent_share: recentShare,
      prior_share: priorShare,
      delta_points: null,
    };
  }

  const deltaPoints = roundToOne(recentShare - priorShare);

  if (deltaPoints >= 5) {
    return {
      status: 'increasing',
      label: 'Zone 2 share is rising',
      detail: `Recent ride time is ${recentShare}% Zone 2 versus ${priorShare}% before.`,
      recent_share: recentShare,
      prior_share: priorShare,
      delta_points: deltaPoints,
    };
  }

  if (deltaPoints <= -5) {
    return {
      status: 'slipping',
      label: 'Zone 2 share is slipping',
      detail: `Recent ride time is ${recentShare}% Zone 2 versus ${priorShare}% before.`,
      recent_share: recentShare,
      prior_share: priorShare,
      delta_points: deltaPoints,
    };
  }

  return {
    status: 'flat',
    label: 'Zone 2 share is stable',
    detail: `Recent ride time is holding around ${recentShare}% in Zone 2.`,
    recent_share: recentShare,
    prior_share: priorShare,
    delta_points: deltaPoints,
  };
}

function getMissionStatus(
  current: number | null,
  target: number | null,
  direction: 'at_least' | 'at_most',
  projectedBestCase?: number
): 'completed' | 'in_progress' | 'at_risk' {
  if (current !== null && target !== null) {
    const complete =
      direction === 'at_least' ? current >= target : current <= target;
    if (complete) {
      return 'completed';
    }
  }

  if (
    projectedBestCase !== undefined &&
    target !== null &&
    direction === 'at_least' &&
    projectedBestCase < target
  ) {
    return 'at_risk';
  }

  return 'in_progress';
}

function buildComparisons(
  currentWeekRides: RideRow[],
  lastWeekRides: RideRow[],
  recentRides: RideRow[],
  priorRides: RideRow[],
  weightLogs: WeightLogRow[],
  currentWeight: number | null,
  goalWeight: number,
  blockStart: string,
  transformationDay: number
): CoachComparison[] {
  const currentWeekMinutes = sum(currentWeekRides.map((ride) => ride.duration_minutes));
  const lastWeekMinutes = sum(lastWeekRides.map((ride) => ride.duration_minutes));
  const weeklyDelta = currentWeekMinutes - lastWeekMinutes;

  const recentZone2Share = getZone2Share(recentRides);
  const priorZone2Share = getZone2Share(priorRides);
  const monthlyDelta =
    recentZone2Share !== null && priorZone2Share !== null
      ? roundToOne(recentZone2Share - priorZone2Share)
      : null;

  const blockStartWeight = getWeightOnOrNearDate(weightLogs, blockStart)?.weight_lbs ?? null;
  const targetLoss =
    blockStartWeight !== null && blockStartWeight > goalWeight
      ? roundToOne(blockStartWeight - goalWeight)
      : null;
  const actualLoss =
    blockStartWeight !== null && currentWeight !== null
      ? roundToOne(blockStartWeight - currentWeight)
      : null;
  const expectedLoss =
    targetLoss !== null
      ? roundToOne((targetLoss * transformationDay) / TRANSFORMATION_TOTAL_DAYS)
      : null;
  const transformationDelta =
    actualLoss !== null && expectedLoss !== null
      ? roundToOne(actualLoss - expectedLoss)
      : null;

  return [
    {
      id: 'week_vs_last_week',
      label: 'This Week vs Last Week',
      context: 'Ride minutes',
      current_value: currentWeekMinutes,
      previous_value: lastWeekMinutes,
      delta: weeklyDelta,
      unit: 'min',
      trend: getComparisonTrend(weeklyDelta, 15),
    },
    {
      id: 'month_vs_last_month',
      label: 'This Month vs Last Month',
      context: 'Zone 2 share',
      current_value: recentZone2Share,
      previous_value: priorZone2Share,
      delta: monthlyDelta,
      unit: '%',
      trend: getComparisonTrend(monthlyDelta, 3),
    },
    {
      id: 'transformation_block',
      label: '12-Week Transformation',
      context: 'Actual loss vs expected loss',
      current_value: actualLoss,
      previous_value: expectedLoss,
      delta: transformationDelta,
      unit: 'lbs',
      trend: getComparisonTrend(transformationDelta, 0.5),
    },
  ];
}

function buildAlerts(
  weeklyForecast: WeeklyForecast,
  weightForecast: WeightForecast,
  fitnessForecast: FitnessForecast,
  zone2Forecast: Zone2Forecast,
  beatMission: WeeklyMission
): TrendAlert[] {
  const alerts: TrendAlert[] = [];

  if (weeklyForecast.status === 'at_risk') {
    alerts.push({
      id: 'behind_pace',
      severity: 'hard_push',
      title: 'Behind weekly pace',
      body: weeklyForecast.detail,
    });
  } else if (weeklyForecast.status === 'tight') {
    alerts.push({
      id: 'week_tight',
      severity: 'watch',
      title: 'Week is tight',
      body: weeklyForecast.detail,
    });
  }

  if (zone2Forecast.status === 'slipping') {
    alerts.push({
      id: 'zone2_slipping',
      severity: 'hard_push',
      title: 'Zone 2 is slipping',
      body: zone2Forecast.detail,
    });
  } else if (zone2Forecast.status === 'increasing') {
    alerts.push({
      id: 'zone2_rising',
      severity: 'good',
      title: 'Zone 2 momentum is rising',
      body: zone2Forecast.detail,
    });
  }

  if (weightForecast.status === 'stalling') {
    alerts.push({
      id: 'weight_stalling',
      severity: 'watch',
      title: 'Weight trend is stalling',
      body: weightForecast.detail,
    });
  } else if (weightForecast.status === 'projecting') {
    alerts.push({
      id: 'weight_projecting',
      severity: 'good',
      title: 'Goal date is alive',
      body: weightForecast.detail,
    });
  }

  if (fitnessForecast.status === 'regressing') {
    alerts.push({
      id: 'fitness_slipping',
      severity: 'watch',
      title: 'Aerobic efficiency is slipping',
      body: fitnessForecast.detail,
    });
  }

  alerts.push({
    id: 'new_benchmark_available',
    severity: beatMission.status === 'completed' ? 'good' : 'watch',
    title: 'New benchmark available',
    body: beatMission.description,
  });

  return alerts;
}

function buildHeadlineAndAction(
  weeklyForecast: WeeklyForecast,
  weightForecast: WeightForecast,
  fitnessForecast: FitnessForecast,
  zone2Forecast: Zone2Forecast
): Pick<CoachSnapshot, 'headline' | 'next_action' | 'coach_tone'> {
  if (weeklyForecast.status === 'at_risk') {
    return {
      headline: 'You are behind the weekly plan.',
      next_action: `Schedule ${weeklyForecast.rides_remaining} more ride${weeklyForecast.rides_remaining !== 1 ? 's' : ''} on the remaining ride days. No drifting.`,
      coach_tone: 'direct',
    };
  }

  if (zone2Forecast.status === 'slipping') {
    return {
      headline: 'Your aerobic base focus is drifting.',
      next_action: 'Make the next ride a clean 30 to 45 minute Zone 2 session and protect the week.',
      coach_tone: 'direct',
    };
  }

  if (weightForecast.status === 'stalling') {
    return {
      headline: 'Training is moving, but the scale trend is stalling.',
      next_action: 'Keep ride consistency high and tighten weight logging so the goal-date trend can reappear.',
      coach_tone: 'direct',
    };
  }

  if (fitnessForecast.status === 'improving' && zone2Forecast.status === 'increasing') {
    return {
      headline: 'You are building real aerobic momentum.',
      next_action: 'Stay aggressive on consistency and keep stacking disciplined Zone 2 minutes this week.',
      coach_tone: 'direct',
    };
  }

  return {
    headline: 'Momentum is there, but this week still needs intent.',
    next_action: 'Use the mission stack, beat last week, and keep the next ride controlled enough to feed the long game.',
    coach_tone: 'direct',
  };
}

// GET /api/dashboard/summary
dashboardRouter.get('/summary', (_req: Request, res: Response) => {
  const db = getDb();

  const user = db.prepare('SELECT * FROM users').get() as UserRow | undefined;
  if (!user) {
    return res.status(404).json({ error: 'No user profile found.' });
  }

  const weekStart = currentWeekMonday();
  const ridesThisWeek = (
    db
      .prepare(
        `SELECT COUNT(*) AS count FROM rides
         WHERE deleted_at IS NULL AND date >= ?`
      )
      .get(weekStart) as { count: number }
  ).count;

  const allRideDates = (
    db
      .prepare(`SELECT date FROM rides WHERE deleted_at IS NULL ORDER BY date ASC`)
      .all() as { date: string }[]
  ).map((ride) => ride.date);

  const streak = calculateStreak(allRideDates);

  const recentRides = db
    .prepare(
      `SELECT r.*, b.name AS bike_name
       FROM rides r
       LEFT JOIN bikes b ON r.bike_id = b.id
       WHERE r.deleted_at IS NULL
       ORDER BY r.date DESC, r.id DESC
       LIMIT 5`
    )
    .all() as RideWithBikeName[];

  const latestWeight = db
    .prepare(`SELECT * FROM weight_logs WHERE deleted_at IS NULL ORDER BY date DESC LIMIT 1`)
    .get() as WeightLogRow | undefined;

  const weightThirtyDaysAgo = db
    .prepare(
      `SELECT * FROM weight_logs
       WHERE deleted_at IS NULL AND date <= date('now', '-30 days')
       ORDER BY date DESC
       LIMIT 1`
    )
    .get() as WeightLogRow | undefined;

  const changeThisMonth =
    latestWeight && weightThirtyDaysAgo
      ? roundToOne(latestWeight.weight_lbs - weightThirtyDaysAgo.weight_lbs)
      : null;

  const allWeightLogs = db
    .prepare(
      `SELECT date, weight_lbs FROM weight_logs
       WHERE deleted_at IS NULL
       ORDER BY date ASC`
    )
    .all() as { date: string; weight_lbs: number }[];

  const projectedArrival =
    latestWeight && user.goal_weight
      ? projectGoalDate(latestWeight.weight_lbs, user.goal_weight, allWeightLogs)
      : null;

  const summary: DashboardSummary = {
    this_week: {
      rides_completed: ridesThisWeek,
      weekly_goal: user.weekly_goal,
      rides_remaining: Math.max(0, user.weekly_goal - ridesThisWeek),
    },
    streak,
    recent_rides: recentRides,
    weight_summary: {
      current_weight: latestWeight?.weight_lbs ?? null,
      goal_weight: user.goal_weight,
      change_this_month: changeThisMonth,
      projected_arrival: projectedArrival,
    },
  };

  return res.json(summary);
});

// GET /api/dashboard/coach
dashboardRouter.get('/coach', (_req: Request, res: Response) => {
  const db = getDb();

  const user = db.prepare('SELECT * FROM users').get() as UserRow | undefined;
  if (!user) {
    return res.status(404).json({ error: 'No user profile found.' });
  }

  const rides = db
    .prepare(`SELECT * FROM rides WHERE deleted_at IS NULL ORDER BY date ASC, id ASC`)
    .all() as RideRow[];

  const weightLogs = db
    .prepare(`SELECT * FROM weight_logs WHERE deleted_at IS NULL ORDER BY date ASC, id ASC`)
    .all() as WeightLogRow[];

  const today = getTodayLocalDate();
  const weekStart = currentWeekMonday();
  const nextWeekStart = addDays(weekStart, 7);
  const lastWeekStart = addDays(weekStart, -7);
  const recentWindowStart = addDays(today, -(RECENT_WINDOW_DAYS - 1));
  const recentWindowEnd = addDays(today, 1);
  const priorWindowStart = addDays(recentWindowStart, -RECENT_WINDOW_DAYS);
  const blockStart = getCurrentTransformationBlockStart(user.created_at, today);
  const transformationDay = Math.min(
    TRANSFORMATION_TOTAL_DAYS,
    daysBetween(blockStart, today) + 1
  );

  const currentWeekRides = ridesInRange(rides, weekStart, nextWeekStart);
  const lastWeekRides = ridesInRange(rides, lastWeekStart, weekStart);
  const recentRides = ridesInRange(rides, recentWindowStart, recentWindowEnd);
  const priorRides = ridesInRange(rides, priorWindowStart, recentWindowStart);
  const recentComparableRides = recentRides.filter((ride) => ride.duration_minutes >= 30);
  const priorComparableRides = priorRides.filter((ride) => ride.duration_minutes >= 30);
  const currentWeekComparableRides = currentWeekRides.filter(
    (ride) => ride.duration_minutes >= 30
  );
  const lastWeekComparableRides = lastWeekRides.filter((ride) => ride.duration_minutes >= 30);

  const latestWeight = weightLogs[weightLogs.length - 1];
  const recentWeightLogs = weightLogsInRange(weightLogs, recentWindowStart, recentWindowEnd);
  const recentWeightChange =
    recentWeightLogs.length >= 2
      ? roundToOne(
          recentWeightLogs[recentWeightLogs.length - 1].weight_lbs -
            recentWeightLogs[0].weight_lbs
        )
      : null;

  const projectedGoalDate =
    latestWeight && user.goal_weight
      ? projectGoalDate(
          latestWeight.weight_lbs,
          user.goal_weight,
          weightLogs.map((entry) => ({ date: entry.date, weight_lbs: entry.weight_lbs }))
        )
      : null;

  const rideDays = parseRideDays(user.ride_days);
  const remainingPreferredRideDays = getRemainingPreferredRideDays(rideDays, today);
  const weeklyForecast = buildWeeklyForecast(
    currentWeekRides.length,
    user.weekly_goal,
    remainingPreferredRideDays
  );
  const weightForecast = buildWeightForecast(
    latestWeight?.weight_lbs ?? null,
    user.goal_weight,
    projectedGoalDate,
    recentWeightChange
  );
  const fitnessForecast = buildFitnessForecast(recentComparableRides, priorComparableRides);
  const zone2Forecast = buildZone2Forecast(recentRides, priorRides);

  const currentWeekZone2Minutes = sum(
    currentWeekRides
      .filter((ride) => ride.hr_zone === 2)
      .map((ride) => ride.duration_minutes)
  );
  const baselineWeeklyZone2Minutes = sum(
    recentRides.filter((ride) => ride.hr_zone === 2).map((ride) => ride.duration_minutes)
  ) / 4;
  const zone2TargetMinutes = Math.max(
    user.weekly_goal * 30,
    Math.round((baselineWeeklyZone2Minutes + user.weekly_goal * 15) / 5) * 5
  );

  const lastWeekMinutes = sum(lastWeekRides.map((ride) => ride.duration_minutes));
  const currentWeekMinutes = sum(currentWeekRides.map((ride) => ride.duration_minutes));
  const currentWeekComparableAvgHr = average(
    currentWeekComparableRides.map((ride) => ride.avg_hr)
  );
  const lastWeekComparableAvgHr = average(
    lastWeekComparableRides.map((ride) => ride.avg_hr)
  );

  const missionOne: WeeklyMission = {
    id: 'weekly_goal',
    title: 'Hit the weekly ride target',
    description: `Log ${user.weekly_goal} rides this week. Consistency is non-negotiable.`,
    status: getMissionStatus(
      currentWeekRides.length,
      user.weekly_goal,
      'at_least',
      currentWeekRides.length + remainingPreferredRideDays
    ),
    current: currentWeekRides.length,
    target: user.weekly_goal,
    unit: 'rides',
    direction: 'at_least',
  };

  const missionTwo: WeeklyMission = {
    id: 'zone2_minutes',
    title: 'Protect Zone 2 time',
    description: `Reach ${zone2TargetMinutes} Zone 2 minutes this week so the aerobic base keeps moving.`,
    status: getMissionStatus(
      currentWeekZone2Minutes,
      zone2TargetMinutes,
      'at_least',
      currentWeekZone2Minutes + remainingPreferredRideDays * 30
    ),
    current: currentWeekZone2Minutes,
    target: zone2TargetMinutes,
    unit: 'min',
    direction: 'at_least',
  };

  const beatMission: WeeklyMission =
    lastWeekComparableAvgHr !== null
      ? {
          id: 'beat_last_week_efficiency',
          title: 'Beat last week on aerobic efficiency',
          description: `Finish this week below ${roundToOne(lastWeekComparableAvgHr - 1)} bpm on rides of 30+ minutes.`,
          status: getMissionStatus(
            currentWeekComparableAvgHr,
            roundToOne(lastWeekComparableAvgHr - 1),
            'at_most'
          ),
          current: currentWeekComparableAvgHr,
          target: roundToOne(lastWeekComparableAvgHr - 1),
          unit: 'bpm',
          direction: 'at_most',
        }
      : {
          id: 'beat_last_week_volume',
          title: 'Beat last week on volume',
          description: `Push beyond last week's ${lastWeekMinutes} minutes by reaching ${lastWeekMinutes + 15} total minutes.`,
          status: getMissionStatus(
            currentWeekMinutes,
            lastWeekMinutes + 15,
            'at_least',
            currentWeekMinutes + remainingPreferredRideDays * 45
          ),
          current: currentWeekMinutes,
          target: lastWeekMinutes + 15,
          unit: 'min',
          direction: 'at_least',
        };

  const comparisons = buildComparisons(
    currentWeekRides,
    lastWeekRides,
    recentRides,
    priorRides,
    weightLogs,
    latestWeight?.weight_lbs ?? null,
    user.goal_weight,
    blockStart,
    transformationDay
  );

  const alerts = buildAlerts(
    weeklyForecast,
    weightForecast,
    fitnessForecast,
    zone2Forecast,
    beatMission
  );

  const coachVoice = buildHeadlineAndAction(
    weeklyForecast,
    weightForecast,
    fitnessForecast,
    zone2Forecast
  );

  const snapshot: CoachSnapshot = {
    headline: coachVoice.headline,
    coach_tone: coachVoice.coach_tone,
    next_action: coachVoice.next_action,
    transformation_day: transformationDay,
    transformation_total_days: TRANSFORMATION_TOTAL_DAYS,
    weekly_forecast: weeklyForecast,
    weight_forecast: weightForecast,
    fitness_forecast: fitnessForecast,
    zone2_forecast: zone2Forecast,
    missions: [missionOne, missionTwo, beatMission],
    alerts,
    comparisons,
  };

  return res.json(snapshot);
});

// GET /api/dashboard/zones
dashboardRouter.get('/zones', (_req: Request, res: Response) => {
  const db = getDb();

  const rows = db
    .prepare(
      `SELECT
         hr_zone AS zone,
         SUM(duration_minutes) AS total_minutes,
         COUNT(*) AS ride_count
       FROM rides
       WHERE deleted_at IS NULL
       GROUP BY hr_zone
       ORDER BY hr_zone ASC`
    )
    .all() as { zone: number; total_minutes: number; ride_count: number }[];

  const zoneMap = new Map(rows.map((row) => [row.zone, row]));
  const zones: ZoneDistribution[] = [1, 2, 3, 4, 5].map((zone) => ({
    zone,
    name: HR_ZONE_NAMES[zone],
    total_minutes: zoneMap.get(zone)?.total_minutes ?? 0,
    ride_count: zoneMap.get(zone)?.ride_count ?? 0,
  }));

  return res.json(zones);
});

// GET /api/dashboard/bests
dashboardRouter.get('/bests', (_req: Request, res: Response) => {
  const db = getDb();

  function getBest(sql: string): { value: number; ride_id: number; date: string } | null {
    const row = db.prepare(sql).get() as
      | { value: number; ride_id: number; date: string }
      | undefined;
    return row?.value != null ? row : null;
  }

  const bests: PersonalBests = {
    longest_ride_miles: getBest(
      `SELECT distance_miles AS value, id AS ride_id, date
       FROM rides
       WHERE deleted_at IS NULL AND bike_type = 'road' AND distance_miles IS NOT NULL
       ORDER BY distance_miles DESC LIMIT 1`
    ),
    longest_duration_minutes: getBest(
      `SELECT duration_minutes AS value, id AS ride_id, date
       FROM rides
       WHERE deleted_at IS NULL
       ORDER BY duration_minutes DESC LIMIT 1`
    ),
    highest_elevation_ft: getBest(
      `SELECT elevation_ft AS value, id AS ride_id, date
       FROM rides
       WHERE deleted_at IS NULL AND elevation_ft IS NOT NULL
       ORDER BY elevation_ft DESC LIMIT 1`
    ),
    most_calories: getBest(
      `SELECT calories_burned AS value, id AS ride_id, date
       FROM rides
       WHERE deleted_at IS NULL AND calories_burned IS NOT NULL
       ORDER BY calories_burned DESC LIMIT 1`
    ),
    best_aerobic_efficiency: getBest(
      `SELECT avg_hr AS value, id AS ride_id, date
       FROM rides
       WHERE deleted_at IS NULL AND duration_minutes >= 30
       ORDER BY avg_hr ASC LIMIT 1`
    ),
  };

  return res.json(bests);
});
