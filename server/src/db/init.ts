import { getDb } from './database';

/**
 * Creates all four application tables on first run.
 * Uses IF NOT EXISTS so this is safe to call on every server start.
 *
 * Tables:
 *   users        — single user profile (age, weight, goal, preferred ride days)
 *   bikes        — equipment registry (road or stationary)
 *   rides        — every ride log, linked to a bike
 *   weight_logs  — daily weigh-ins for trend tracking
 */
export function initializeDatabase(): void {
  const db = getDb();

  // Run all CREATE TABLE statements in a single transaction
  const createTables = db.transaction(() => {
    // ------------------------------------------------------------------
    // users
    // Single-user app — there will only ever be one row, but the table
    // is normalized so the schema could support multi-user in Phase 2.
    // ride_days is stored as a JSON array string, e.g. '["mon","wed","fri"]'
    // ------------------------------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        name         TEXT    NOT NULL,
        age          INTEGER NOT NULL,        -- used for max HR calculation (220 - age)
        weight_lbs   REAL    NOT NULL,        -- current weight in lbs
        goal_weight  REAL    NOT NULL,        -- target weight in lbs
        weekly_goal  INTEGER NOT NULL DEFAULT 3, -- rides per week target
        ride_days    TEXT    NOT NULL DEFAULT '["mon","wed","fri"]', -- JSON array
        created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
        updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
      )
    `);

    // ------------------------------------------------------------------
    // bikes
    // Equipment registry. total_miles is NOT stored — computed at query
    // time by summing distance_miles from all linked active rides.
    // ------------------------------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS bikes (
        id                 INTEGER PRIMARY KEY AUTOINCREMENT,
        name               TEXT    NOT NULL,       -- e.g. "Road Bike", "Peloton"
        type               TEXT    NOT NULL        -- 'road' | 'stationary'
                             CHECK (type IN ('road', 'stationary')),
        brand              TEXT,
        model              TEXT,
        purchase_date      TEXT,                   -- ISO date YYYY-MM-DD, optional
        maintenance_notes  TEXT,
        deleted_at         TEXT,                   -- soft delete; NULL = active
        created_at         TEXT    NOT NULL DEFAULT (datetime('now'))
      )
    `);

    // ------------------------------------------------------------------
    // rides
    // Core feature table. Supports both bike types — road-only fields
    // (elevation_ft, strava_url) and stationary-only (resistance_level)
    // are nullable and set to NULL when not applicable.
    //
    // hr_zone is denormalized (computed from avg_hr + user age) and stored
    // alongside the ride for fast aggregation queries.
    // calories_burned is a MET-based estimate stored as a rounded integer.
    // ------------------------------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS rides (
        id                INTEGER PRIMARY KEY AUTOINCREMENT,
        bike_id           INTEGER NOT NULL REFERENCES bikes(id),
        bike_type         TEXT    NOT NULL
                            CHECK (bike_type IN ('road', 'stationary')),
        date              TEXT    NOT NULL,         -- ISO date YYYY-MM-DD
        duration_minutes  INTEGER NOT NULL,         -- total ride time in minutes
        distance_miles    REAL,                     -- actual (road) or estimated (stationary)
        elevation_ft      INTEGER,                  -- road only; NULL for stationary
        resistance_level  INTEGER,                  -- stationary only; NULL for road
        avg_hr            INTEGER,                  -- average heart rate in bpm
        max_hr            INTEGER,                  -- max heart rate in bpm
        hr_zone           INTEGER,                  -- computed zone 1–5 stored for fast queries
        effort_rating     INTEGER NOT NULL          -- perceived exertion 1–10
                            CHECK (effort_rating BETWEEN 1 AND 10),
        calories_burned   INTEGER,                  -- MET-based estimate, rounded
        strava_url        TEXT,                     -- optional; road only
        notes             TEXT,
        deleted_at        TEXT,                     -- soft delete; NULL = active
        created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
      )
    `);

    // ------------------------------------------------------------------
    // weight_logs
    // Daily weigh-ins for trend analysis and goal projection.
    // ------------------------------------------------------------------
    db.exec(`
      CREATE TABLE IF NOT EXISTS weight_logs (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        date        TEXT    NOT NULL,               -- ISO date YYYY-MM-DD
        weight_lbs  REAL    NOT NULL,               -- weight in lbs (never kg)
        notes       TEXT,                           -- e.g. "post-ride", "morning"
        deleted_at  TEXT,                           -- soft delete; NULL = active
        created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
      )
    `);
  });

  createTables();

  // ------------------------------------------------------------------
  // Indexes — created separately (outside the table transaction) using
  // IF NOT EXISTS so they are safe to run on every server start.
  //
  // rides indexes:
  //   idx_rides_date    — speeds up weekly/date-range queries
  //   idx_rides_bike_id — speeds up per-bike total-miles aggregation
  //
  // weight_logs indexes:
  //   idx_weight_logs_date_active — partial unique index; enforces one
  //     active (non-deleted) entry per date while allowing re-logging
  //     a date after the original has been soft-deleted
  //   idx_weight_logs_date — covers all rows for chart range queries
  // ------------------------------------------------------------------
  db.exec(`CREATE INDEX IF NOT EXISTS idx_rides_date ON rides(date)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_rides_bike_id ON rides(bike_id)`);
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_weight_logs_date_active
      ON weight_logs(date) WHERE deleted_at IS NULL
  `);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_weight_logs_date ON weight_logs(date)`);

  console.log('Database initialized — tables: users, bikes, rides, weight_logs');
}
