# Data Model
## Bike Riding & Weight Loss Tracker

**Database:** SQLite
**Driver:** `better-sqlite3`
**Last Updated:** 2026-03-20

---

## Overview

The database contains 4 tables:

| Table         | Purpose                                      |
|---------------|----------------------------------------------|
| `users`       | Single user profile (age, weight, goals)     |
| `rides`       | Every ride logged (road or stationary)       |
| `weight_logs` | Daily weight entries                         |
| `bikes`       | Equipment registry (road + stationary bikes) |

All user-generated data tables include a `deleted_at` column for soft deletes.
Hard deletes are never performed.

---

## Table: `users`

Stores the single user's profile. Only one row is expected.

```sql
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  age           INTEGER NOT NULL,              -- Used to calculate max HR (220 - age)
  weight_lbs    REAL    NOT NULL,              -- Current weight; updated when weight log changes
  goal_weight   REAL    NOT NULL,              -- Target weight in lbs
  weekly_goal   INTEGER NOT NULL DEFAULT 3,   -- Rides per week target
  ride_days     TEXT    NOT NULL DEFAULT '[]', -- JSON array of preferred ride days e.g. '["mon","wed","fri"]'
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);
```

**Notes:**
- `weight_lbs` can be kept in sync with the most recent `weight_logs` entry via app logic.
- `age` is used exclusively for HR zone calculation. Update annually or when corrected.
- `weekly_goal` defaults to 3 but can be adjusted by the user in settings.

---

## Table: `bikes`

Registry of all bikes owned. Currently 2: one road bike, one stationary.

```sql
CREATE TABLE IF NOT EXISTS bikes (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  name               TEXT    NOT NULL,                    -- Display name, e.g. "Trek Road Bike"
  type               TEXT    NOT NULL                     -- 'road' or 'stationary'
                     CHECK (type IN ('road', 'stationary')),
  brand              TEXT,                                -- Optional manufacturer
  model              TEXT,                                -- Optional model name
  purchase_date      TEXT,                                -- ISO date (YYYY-MM-DD), optional
  maintenance_notes  TEXT,                                -- Free-form maintenance log
  deleted_at         TEXT,                                -- Soft delete; NULL = active
  created_at         TEXT    NOT NULL DEFAULT (datetime('now'))
);
```

**Notes:**
- `total_miles` is not stored directly — it is computed at query time by summing
  `distance_miles` from all linked rides where `deleted_at IS NULL`.
- A bike should never be hard-deleted; set `deleted_at` to archive it.

---

## Table: `rides`

Core table. Each row represents one ride session.

```sql
CREATE TABLE IF NOT EXISTS rides (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  bike_id            INTEGER NOT NULL REFERENCES bikes(id),
  bike_type          TEXT    NOT NULL                     -- Denormalized for fast filtering
                     CHECK (bike_type IN ('road', 'stationary')),
  date               TEXT    NOT NULL,                    -- ISO date (YYYY-MM-DD)
  duration_minutes   INTEGER NOT NULL                     -- Total ride time in minutes
                     CHECK (duration_minutes > 0),
  distance_miles     REAL,                                -- Required for road; optional for stationary
  elevation_ft       INTEGER,                             -- Road only; NULL for stationary
  resistance_level   INTEGER,                             -- Stationary only; NULL for road
  avg_hr             INTEGER NOT NULL                     -- Average heart rate in bpm
                     CHECK (avg_hr BETWEEN 40 AND 220),
  max_hr             INTEGER NOT NULL                     -- Max heart rate in bpm
                     CHECK (max_hr BETWEEN 40 AND 220),
  hr_zone            INTEGER NOT NULL                     -- Computed: 1–5 based on avg_hr and user age
                     CHECK (hr_zone BETWEEN 1 AND 5),
  effort_rating      INTEGER NOT NULL                     -- Perceived exertion 1–10
                     CHECK (effort_rating BETWEEN 1 AND 10),
  calories_burned    INTEGER,                             -- Computed MET-based estimate
  strava_url         TEXT,                                -- Road only; optional Strava activity link
  notes              TEXT,                                -- Free-form notes
  deleted_at         TEXT,                                -- Soft delete; NULL = active
  created_at         TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Index for fast weekly/date queries
CREATE INDEX IF NOT EXISTS idx_rides_date ON rides(date);

-- Index for per-bike queries
CREATE INDEX IF NOT EXISTS idx_rides_bike_id ON rides(bike_id);
```

**Field Rules:**
| Field            | Road Bike | Stationary Bike |
|------------------|-----------|-----------------|
| `distance_miles` | Required  | Optional        |
| `elevation_ft`   | Optional  | NULL            |
| `resistance_level`| NULL     | Required        |
| `strava_url`     | Optional  | NULL            |

**Computed Fields (calculated in app layer, stored in DB):**
- `hr_zone`: computed from `avg_hr` and `users.age` at save time
- `calories_burned`: computed from `duration_minutes`, `effort_rating`, and `users.weight_lbs`

---

## Table: `weight_logs`

One entry per weigh-in. The user may log weight daily or less frequently.

```sql
CREATE TABLE IF NOT EXISTS weight_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  date        TEXT    NOT NULL,                 -- ISO date (YYYY-MM-DD); one active entry per day
  weight_lbs  REAL    NOT NULL                  -- Weight in lbs
              CHECK (weight_lbs > 0),
  notes       TEXT,                             -- Optional: "morning", "post-ride", etc.
  deleted_at  TEXT,                             -- Soft delete; NULL = active
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Partial unique index: only one ACTIVE entry per date (allows soft-deleted duplicates)
-- A plain UNIQUE on `date` would block re-logging a date after soft-deleting the original entry
CREATE UNIQUE INDEX IF NOT EXISTS idx_weight_logs_date_active
  ON weight_logs(date) WHERE deleted_at IS NULL;

-- Index for time-range chart queries (covers all rows including soft-deleted)
CREATE INDEX IF NOT EXISTS idx_weight_logs_date ON weight_logs(date);
```

**Notes:**
- The partial unique index allows only one active (non-deleted) entry per date, while
  permitting a new entry after the original has been soft-deleted.
- Weight trend line and projected arrival date are computed at query time in the app layer.

---

## Relationships

```
users (1)
  └── (computed reference via app logic) → weight_logs
  └── (computed reference via app logic) → rides (for HR zone + calorie calculations)

bikes (1) ──────────────────────────── (many) rides
  FK: rides.bike_id → bikes.id
```

- `rides.bike_id` → `bikes.id` (FK, ON DELETE RESTRICT — cannot delete a bike with rides)
- `rides.bike_type` mirrors `bikes.type` (denormalized for fast filter queries without JOIN)
- There is no FK between `users` and other tables — user ID is implicit (single user app)

---

## Soft Delete Pattern

All queries against `rides`, `weight_logs`, and `bikes` must include:

```sql
WHERE deleted_at IS NULL
```

To soft-delete a record:

```sql
UPDATE rides SET deleted_at = datetime('now') WHERE id = ?;
```

To restore a record (explicit action only):

```sql
UPDATE rides SET deleted_at = NULL WHERE id = ?;
```

---

## Computed Queries Reference

### Total miles per bike
```sql
SELECT bike_id, SUM(distance_miles) AS total_miles
FROM rides
WHERE deleted_at IS NULL
GROUP BY bike_id;
```

### Rides this week (Monday–Sunday)
```sql
SELECT * FROM rides
WHERE deleted_at IS NULL
  AND date >= date('now', 'weekday 1', '-7 days')
  AND date <= date('now', 'weekday 0');
```

### Current streak (consecutive weeks with ≥ 3 rides)
Computed in the application layer by grouping rides by ISO week and walking backwards.

### Personal bests
```sql
-- Longest ride (miles)
SELECT MAX(distance_miles) FROM rides WHERE deleted_at IS NULL AND bike_type = 'road';

-- Most calories
SELECT MAX(calories_burned) FROM rides WHERE deleted_at IS NULL;

-- Best aerobic efficiency (lowest avg HR for rides >= 30 min)
SELECT MIN(avg_hr) FROM rides WHERE deleted_at IS NULL AND duration_minutes >= 30;
```

### Weight trend (last 30 days)
```sql
SELECT date, weight_lbs FROM weight_logs
WHERE deleted_at IS NULL
  AND date >= date('now', '-30 days')
ORDER BY date ASC;
```
