import { apiFetch } from './client';
import type { Ride } from './rides';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DashboardSummary {
  this_week: {
    rides_completed: number;
    weekly_goal: number;
    rides_remaining: number;
  };
  streak: {
    current: number;
    best: number;
  };
  recent_rides: Ride[];
  weight_summary: {
    current_weight: number | null;
    goal_weight: number | null;
    change_this_month: number | null;
    projected_arrival: string | null;
  };
}

export interface ZoneDistribution {
  zone: number;
  name: string;
  total_minutes: number;
  ride_count: number;
}

export interface PersonalBests {
  longest_ride_miles: { value: number; ride_id: number; date: string } | null;
  longest_duration_minutes: { value: number; ride_id: number; date: string } | null;
  highest_elevation_ft: { value: number; ride_id: number; date: string } | null;
  most_calories: { value: number; ride_id: number; date: string } | null;
  best_aerobic_efficiency: { value: number; ride_id: number; date: string } | null;
}

export interface WeeklyForecast {
  status: 'on_track' | 'tight' | 'at_risk';
  label: string;
  detail: string;
  rides_completed: number;
  weekly_goal: number;
  rides_remaining: number;
  remaining_preferred_ride_days: number;
}

export interface WeightForecast {
  status: 'projecting' | 'stalling' | 'goal_reached' | 'insufficient_data';
  label: string;
  detail: string;
  projected_goal_date: string | null;
  pounds_to_goal: number | null;
  recent_change_lbs: number | null;
}

export interface FitnessForecast {
  status: 'improving' | 'flat' | 'regressing' | 'insufficient_data';
  label: string;
  detail: string;
  recent_avg_hr: number | null;
  prior_avg_hr: number | null;
  delta_bpm: number | null;
  comparable_ride_count: number;
}

export interface Zone2Forecast {
  status: 'increasing' | 'flat' | 'slipping' | 'insufficient_data';
  label: string;
  detail: string;
  recent_share: number | null;
  prior_share: number | null;
  delta_points: number | null;
}

export interface WeeklyMission {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'in_progress' | 'at_risk';
  current: number | null;
  target: number | null;
  unit: string;
  direction: 'at_least' | 'at_most';
}

export interface TrendAlert {
  id: string;
  severity: 'good' | 'watch' | 'hard_push';
  title: string;
  body: string;
}

export interface CoachComparison {
  id: string;
  label: string;
  context: string;
  current_value: number | null;
  previous_value: number | null;
  delta: number | null;
  unit: string;
  trend: 'up' | 'down' | 'flat' | 'insufficient_data';
}

export interface CoachSnapshot {
  headline: string;
  coach_tone: 'direct';
  next_action: string;
  transformation_day: number;
  transformation_total_days: number;
  weekly_forecast: WeeklyForecast;
  weight_forecast: WeightForecast;
  fitness_forecast: FitnessForecast;
  zone2_forecast: Zone2Forecast;
  missions: WeeklyMission[];
  alerts: TrendAlert[];
  comparisons: CoachComparison[];
}

// ── API calls ─────────────────────────────────────────────────────────────────

export function getDashboardSummary(): Promise<DashboardSummary> {
  return apiFetch<DashboardSummary>('/dashboard/summary');
}

export function getDashboardCoach(): Promise<CoachSnapshot> {
  return apiFetch<CoachSnapshot>('/dashboard/coach');
}

export function getDashboardZones(): Promise<ZoneDistribution[]> {
  return apiFetch<ZoneDistribution[]>('/dashboard/zones');
}

export function getDashboardBests(): Promise<PersonalBests> {
  return apiFetch<PersonalBests>('/dashboard/bests');
}
