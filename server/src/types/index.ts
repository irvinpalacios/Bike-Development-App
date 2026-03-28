// ─────────────────────────────────────────────
// Database row types — shape of rows returned by better-sqlite3 queries
// ─────────────────────────────────────────────

export interface UserRow {
  id: number;
  name: string;
  age: number;            // Used for max HR calculation: 220 - age
  weight_lbs: number;
  goal_weight: number;
  weekly_goal: number;    // Target rides per week
  ride_days: string;      // JSON string e.g. '["mon","wed","fri"]'
  created_at: string;
  updated_at: string;
}

export interface BikeRow {
  id: number;
  name: string;
  type: 'road' | 'stationary';
  brand: string | null;
  model: string | null;
  purchase_date: string | null;
  maintenance_notes: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface RideRow {
  id: number;
  bike_id: number;
  bike_type: 'road' | 'stationary';
  date: string;               // ISO date YYYY-MM-DD
  duration_minutes: number;
  distance_miles: number | null;
  elevation_ft: number | null;
  resistance_level: number | null;
  avg_hr: number;
  max_hr: number;
  hr_zone: number;            // Computed: 1–5
  effort_rating: number;      // 1–10
  calories_burned: number | null;
  strava_url: string | null;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface WeightLogRow {
  id: number;
  date: string;               // ISO date YYYY-MM-DD
  weight_lbs: number;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
}

// ─────────────────────────────────────────────
// Extended response types (include computed fields)
// ─────────────────────────────────────────────

export interface RideWithBikeName extends RideRow {
  bike_name: string | null;
}

export interface BikeWithStats extends BikeRow {
  total_miles: number;   // Computed: SUM of distance_miles from active rides
  total_rides: number;   // Computed: COUNT of active rides
}

// ─────────────────────────────────────────────
// API request payload types
// ─────────────────────────────────────────────

export interface CreateRidePayload {
  bike_id: number;
  date: string;
  duration_minutes: number;
  distance_miles?: number;
  elevation_ft?: number;
  resistance_level?: number;
  avg_hr: number;
  max_hr: number;
  effort_rating: number;
  strava_url?: string;
  notes?: string;
}

// All fields optional for PATCH-style updates
export type UpdateRidePayload = Partial<Omit<CreateRidePayload, 'bike_id'>>;

export interface CreateWeightLogPayload {
  date: string;
  weight_lbs: number;
  notes?: string;
}

export type UpdateWeightLogPayload = Partial<CreateWeightLogPayload>;

export interface CreateBikePayload {
  name: string;
  type: 'road' | 'stationary';
  brand?: string;
  model?: string;
  purchase_date?: string;
  maintenance_notes?: string;
}

export type UpdateBikePayload = Partial<CreateBikePayload>;

export interface UpdateUserPayload {
  name?: string;
  age?: number;
  weight_lbs?: number;
  goal_weight?: number;
  weekly_goal?: number;
  ride_days?: string[];   // Array on the wire; stored as JSON string in DB
}

// ─────────────────────────────────────────────
// Dashboard response types
// ─────────────────────────────────────────────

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
  recent_rides: RideWithBikeName[];
  weight_summary: {
    current_weight: number | null;
    goal_weight: number | null;
    change_this_month: number | null;
    projected_arrival: string | null;  // ISO date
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
