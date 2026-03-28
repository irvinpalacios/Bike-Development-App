# Bike Riding & Weight Loss Tracker — Project Overview

## Purpose
A personal single-user app for tracking cycling performance and weight loss progress.
The user is a beginner cyclist building an aerobic base, owns 2 bikes (road + stationary),
and uses an Apple Watch for heart rate data.

---

## Tech Stack

| Layer          | Technology                        |
|----------------|-----------------------------------|
| Frontend       | React + Vite                      |
| Routing        | react-router-dom v7               |
| Data Fetching  | @tanstack/react-query v5          |
| Backend        | Node.js + Express + cors          |
| Database       | SQLite via `better-sqlite3`       |
| Styling        | Tailwind CSS                      |
| Charts         | Recharts                          |
| Language       | TypeScript (client + server)      |
| Dev Runner     | concurrently (runs client + server together) |

---

## Folder Structure

```
Bike Development App/
├── CLAUDE.md
├── package.json             # Monorepo root; runs client + server via concurrently
├── Start Bike Tracker.bat   # Windows launcher script
├── .claude/
│   ├── settings.json
│   └── rules/
│       ├── general-rules.md
│       └── data-rules.md
├── docs/
│   ├── PRD.md
│   ├── architecture.md
│   ├── data-model.md
│   └── design.md
├── client/          # React + Vite frontend
│   ├── public/
│   │   └── sw.js    # Service worker for push notifications
│   └── src/
│       ├── api/         # API client functions (one file per resource)
│       ├── components/  # Shared UI components
│       ├── pages/       # Page-level components (one folder per page)
│       ├── hooks/       # Custom React hooks
│       └── utils/       # Pure utility functions
└── server/          # Node.js + Express backend
    ├── data/        # SQLite database file (bikes.db)
    └── src/
        ├── routes/  # Express route handlers (one file per resource)
        ├── db/      # Database connection + schema initialization
        ├── types/   # Shared TypeScript interfaces for DB rows & API
        └── utils/   # Business logic (hrZone, calories, streak, validate)
```

---

## Database Tables (SQLite)

### `users`
Stores the single user's profile including age (for HR zone calculation) and goal weight.

| Column        | Type    | Notes                            |
|---------------|---------|----------------------------------|
| id            | INTEGER | Primary key                      |
| name          | TEXT    | User's display name              |
| age           | INTEGER | Used for heart rate zone math    |
| weight_lbs    | REAL    | Current weight in lbs            |
| goal_weight   | REAL    | Target weight in lbs             |
| weekly_goal   | INTEGER | Rides per week (default: 3)      |
| ride_days     | TEXT    | JSON array of preferred ride days e.g. '["mon","wed","fri"]' |
| created_at    | TEXT    | ISO timestamp                    |
| updated_at    | TEXT    | ISO timestamp                    |

### `rides`
Logs every ride. Supports both road bike and stationary bike with type-specific fields.

| Column            | Type    | Notes                                        |
|-------------------|---------|----------------------------------------------|
| id                | INTEGER | Primary key                                  |
| bike_id           | INTEGER | FK → bikes.id                                |
| bike_type         | TEXT    | 'road' or 'stationary'                       |
| date              | TEXT    | ISO date (YYYY-MM-DD)                        |
| duration_minutes  | INTEGER | Total ride time                              |
| distance_miles    | REAL    | Required for road; optional for stationary   |
| elevation_ft      | INTEGER | Road bike only; NULL for stationary          |
| resistance_level  | INTEGER | Stationary only; NULL for road               |
| avg_hr            | INTEGER | Average heart rate (bpm)                     |
| max_hr            | INTEGER | Max heart rate (bpm)                         |
| hr_zone           | INTEGER | Computed: zone 1–5 based on avg_hr + age     |
| effort_rating     | INTEGER | Perceived effort 1–10                        |
| calories_burned   | INTEGER | Estimated based on weight + duration + HR    |
| strava_url        | TEXT    | Optional; road bike only                     |
| notes             | TEXT    | Free-form notes                              |
| deleted_at        | TEXT    | Soft delete timestamp; NULL = active         |
| created_at        | TEXT    | ISO timestamp                                |

### `weight_logs`
Daily weight entries for trend tracking and goal projection.

| Column      | Type    | Notes                           |
|-------------|---------|---------------------------------|
| id          | INTEGER | Primary key                     |
| date        | TEXT    | ISO date (YYYY-MM-DD)           |
| weight_lbs  | REAL    | Weight in lbs                   |
| notes       | TEXT    | Optional notes                  |
| deleted_at  | TEXT    | Soft delete timestamp           |
| created_at  | TEXT    | ISO timestamp                   |

### `bikes`
Equipment registry for each bike.

| Column            | Type    | Notes                                          |
|-------------------|---------|------------------------------------------------|
| id                | INTEGER | Primary key                                    |
| name              | TEXT    | e.g., "Road Bike", "Peloton"                  |
| type              | TEXT    | 'road' or 'stationary'                        |
| brand             | TEXT    | Optional                                       |
| model             | TEXT    | Optional                                       |
| purchase_date     | TEXT    | Optional ISO date                              |
| maintenance_notes | TEXT    | Free-form maintenance log                      |
| deleted_at        | TEXT    | Soft delete timestamp                          |
| created_at        | TEXT    | ISO timestamp                                  |

> Note: `total_miles` is NOT a stored column. It is computed at query time by summing
> `distance_miles` from all linked rides where `deleted_at IS NULL`.

---

## API Routes

Base URL: `http://localhost:3001/api`

| Method | Route                    | Description                                          |
|--------|--------------------------|------------------------------------------------------|
| GET    | `/health`                | Server + database health check                       |
| GET    | `/user`                  | Get user profile                                     |
| PUT    | `/user`                  | Create or update user profile                        |
| GET    | `/bikes`                 | List active bikes (includes computed `total_miles`)  |
| GET    | `/bikes/:id`             | Get single bike                                      |
| POST   | `/bikes`                 | Add new bike                                         |
| PUT    | `/bikes/:id`             | Update bike                                          |
| DELETE | `/bikes/:id`             | Soft-delete bike                                     |
| GET    | `/rides`                 | List rides (supports filters: bikeType, from, to, zone, page, limit) |
| GET    | `/rides/:id`             | Get single ride                                      |
| POST   | `/rides`                 | Log new ride (computes `hr_zone` and `calories_burned` server-side) |
| PUT    | `/rides/:id`             | Edit ride                                            |
| DELETE | `/rides/:id`             | Soft-delete ride                                     |
| GET    | `/weight`                | List weight entries (supports `?range=7d\|30d\|90d\|all` or `?from=&to=`) |
| GET    | `/weight/latest`         | Get most recent weight entry                         |
| GET    | `/weight/:id`            | Get single weight entry                              |
| POST   | `/weight`                | Log new weight entry (one active entry per date)     |
| PUT    | `/weight/:id`            | Edit weight entry                                    |
| DELETE | `/weight/:id`            | Soft-delete weight entry                             |
| GET    | `/dashboard/summary`     | Weekly summary, streak, recent rides, weight summary |
| GET    | `/dashboard/coach`       | Coach insights: forecasts, missions, trend alerts    |
| GET    | `/dashboard/zones`       | HR zone distribution (time in each zone)             |
| GET    | `/dashboard/bests`       | Personal bests (longest ride, highest elevation, etc.) |

---

## Design

See [docs/design.md](docs/design.md) for UI/UX design specifications, color palette,
typography, component patterns, and layout guidelines. Follow this file when building
or modifying any frontend UI.

---

## Rules for Claude

> These rules apply to all code written in this project.

1. **Always ask before making architectural changes.** If a proposed change affects
   folder structure, database schema, or API design, stop and confirm with the user first.

2. **Keep components small and focused.** Each React component should do one thing.
   If a component exceeds ~150 lines, consider splitting it.

3. **Use TypeScript everywhere.** No `.js` files in `client/src/` or `server/src/`.
   All props, API responses, and DB rows must be typed.

4. **Always add comments.** Comment non-obvious logic, HR zone calculations, calorie
   formulas, and any business rules. Prefer clarity over cleverness.

5. **Use Tailwind CSS for all styling.** No inline styles, no CSS modules, no
   styled-components. Keep Tailwind classes readable.

6. **Never delete data.** Use soft deletes (`deleted_at` timestamp). All queries
   must filter `WHERE deleted_at IS NULL` by default.

7. **Validate all inputs server-side.** Heart rate: 40–220 bpm. Weight: > 0 lbs.
   Distance: > 0 miles. Duration: > 0 minutes.
