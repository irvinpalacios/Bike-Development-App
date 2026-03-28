# Architecture
## Bike Riding & Weight Loss Tracker

**Last Updated:** 2026-03-20

---

## 1. Tech Stack Decisions

### Frontend — React + Vite

**Why React:**
Widely supported, component-based, and ideal for a dashboard with multiple
interactive widgets. The ecosystem (Recharts, React Query) is mature and fits the needs.

**Why Vite:**
Fast development server with HMR, minimal config overhead compared to CRA or Webpack.
Excellent TypeScript support out of the box.

**Why Tailwind CSS:**
Utility-first styling allows rapid UI development without managing CSS files. Keeps
styling co-located with component markup. Dark mode support is trivial with Tailwind.

**Why Recharts:**
React-native charting library — no separate DOM manipulation. Simple API for line charts
(weight trend) and bar/pie charts (HR zone breakdown). Responsive by default.

---

### Backend — Node.js + Express

**Why Express:**
Minimal and well-understood. No framework overhead for what is essentially a thin CRUD
API over SQLite. Easy to add middleware (validation, error handling) without magic.

**Why TypeScript on the server:**
Shared types between client and server reduce bugs at the API boundary. Same language
across the stack reduces cognitive switching.

---

### Database — SQLite + better-sqlite3

**Why SQLite:**
Single-user personal app with low concurrency needs — SQLite is the right fit. No server
to manage, no connection pooling. The entire database is a single file, easy to back up.

**Why better-sqlite3:**
Synchronous API (no callback/promise overhead for simple queries), excellent performance,
and TypeScript types available. Preferred over `node-sqlite3` for simplicity.

---

## 2. Application Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                     │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │Dashboard │  │ RideLog  │  │WeightLog │  │Equip.  │ │
│  │  Page    │  │  Page    │  │  Page    │  │ Page   │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───┬────┘ │
│       └─────────────┴──────────────┴─────────────┘      │
│                      React Query (data fetching)         │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP (JSON REST API)
┌──────────────────────────▼──────────────────────────────┐
│                  Express Server (Node.js)                │
│                                                         │
│  /api/rides     /api/weight    /api/bikes    /api/user  │
│       │                │             │            │     │
│  ┌────▼────────────────▼─────────────▼────────────▼───┐ │
│  │              better-sqlite3 (sync driver)           │ │
│  └────────────────────────┬────────────────────────────┘ │
└───────────────────────────┼─────────────────────────────┘
                            │
                    ┌───────▼───────┐
                    │  SQLite File  │
                    │  (tracker.db) │
                    └───────────────┘
```

---

## 3. API Endpoints

All endpoints are prefixed with `/api`. Responses are JSON.
All list endpoints return only non-deleted records (`deleted_at IS NULL`).

### User

| Method | Path         | Description                        |
|--------|--------------|------------------------------------|
| GET    | /api/user    | Get user profile                   |
| PUT    | /api/user    | Update user profile (age, weight, goal) |

---

### Rides

| Method | Path              | Description                              |
|--------|-------------------|------------------------------------------|
| GET    | /api/rides        | List all rides (supports filters)        |
| GET    | /api/rides/:id    | Get single ride detail                   |
| POST   | /api/rides        | Log a new ride                           |
| PUT    | /api/rides/:id    | Edit an existing ride                    |
| DELETE | /api/rides/:id    | Soft-delete a ride                       |

**GET /api/rides — Query Params:**
- `bikeType` — `road` | `stationary`
- `from` — ISO date (start of range)
- `to` — ISO date (end of range)
- `zone` — HR zone (1–5)
- `page` — pagination page number (default: 1)
- `limit` — results per page (default: 20)

---

### Weight Logs

| Method | Path                  | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | /api/weight           | List weight entries (range filter)   |
| GET    | /api/weight/latest    | Get most recent weight entry         |
| POST   | /api/weight           | Log a new weight entry               |
| PUT    | /api/weight/:id       | Edit a weight entry                  |
| DELETE | /api/weight/:id       | Soft-delete a weight entry           |

**GET /api/weight — Query Params:**
- `from` — ISO date
- `to` — ISO date
- `range` — shorthand: `7d` | `30d` | `90d` | `all`

---

### Bikes

| Method | Path              | Description                              |
|--------|-------------------|------------------------------------------|
| GET    | /api/bikes        | List all bikes with computed total miles |
| GET    | /api/bikes/:id    | Get bike detail                          |
| POST   | /api/bikes        | Add a new bike                           |
| PUT    | /api/bikes/:id    | Update bike info / maintenance notes     |
| DELETE | /api/bikes/:id    | Soft-delete a bike                       |

---

### Dashboard (Aggregated)

| Method | Path                      | Description                              |
|--------|---------------------------|------------------------------------------|
| GET    | /api/dashboard/summary    | Rides this week, streak, bests, weight   |
| GET    | /api/dashboard/zones      | HR zone distribution (time in each zone) |
| GET    | /api/dashboard/bests      | Personal bests across all rides          |

---

## 4. React Component Tree

```
App
├── Layout
│   ├── Sidebar (navigation links)
│   └── TopBar (current date, weekly goal indicator)
│
├── Pages
│   ├── DashboardPage
│   │   ├── WeeklyProgressWidget
│   │   │   └── ProgressBar
│   │   ├── StreakWidget
│   │   ├── PersonalBestsWall
│   │   │   └── BestCard (×5)
│   │   ├── RecentRidesList
│   │   │   └── RideRow (×5)
│   │   ├── WeightSummaryWidget
│   │   └── HRZoneChart (Recharts PieChart or BarChart)
│   │
│   ├── RideLogPage
│   │   ├── RideForm
│   │   │   ├── BikeSelector
│   │   │   ├── RoadBikeFields (conditional)
│   │   │   ├── StationaryBikeFields (conditional)
│   │   │   └── SharedRideFields (date, HR, effort, notes)
│   │   └── RideList
│   │       ├── RideFilters
│   │       └── RideRow (paginated)
│   │           └── RideDetailDrawer (slide-in panel)
│   │
│   ├── WeightLogPage
│   │   ├── WeightForm
│   │   ├── WeightChart (Recharts LineChart)
│   │   │   ├── WeightTrendLine
│   │   │   ├── GoalWeightLine
│   │   │   └── ProjectionLine
│   │   └── WeightLogList
│   │       └── WeightRow
│   │
│   ├── EquipmentPage
│   │   └── BikeCard (×2)
│   │       ├── BikeStats (total miles, total rides)
│   │       └── MaintenanceNotes
│   │
│   └── SettingsPage
│       ├── UserProfileForm
│       └── NotificationSettings
│           └── RideDaySelector
│
└── Shared Components
    ├── Button
    ├── Input
    ├── Select
    ├── Slider (effort rating)
    ├── Modal
    ├── NudgeBanner
    └── HRZoneBadge
```

---

## 5. Data Flow

### Logging a Ride

1. User fills out `RideForm` and submits.
2. Client-side validation (TypeScript + form library).
3. POST `/api/rides` with ride payload.
4. Server validates inputs (HR range, required fields, bike type consistency).
5. Server computes `hr_zone` and `calories_burned` before INSERT.
6. SQLite INSERT; server responds with created ride object.
7. React Query invalidates `rides` and `dashboard/summary` cache.
8. Dashboard and ride list update automatically.

### Calorie & Zone Computation

Computed **server-side** at save time:
- Fetch current `users.age` and `users.weight_lbs` from DB.
- Calculate `hr_zone` from `avg_hr` and `220 - age`.
- Calculate `calories_burned` from `duration_minutes`, `effort_rating`, and `weight_lbs`.
- Store both computed values on the ride row.

---

## 6. Push Notification Architecture

- Uses the browser **Notifications API** + a **Service Worker** registered at `/sw.js`.
- User selects preferred ride days in Settings (stored in `users.ride_days` as a JSON array,
  e.g. `["mon","wed","fri"]`). The client caches this in `localStorage` for the service worker
  to read without making an API call.
- The service worker checks on each page load whether a notification should be shown:
  - Is today a selected ride day?
  - Has a ride already been logged today?
  - Has the user already dismissed today's nudge?
- If all conditions pass, show a browser notification.
- No server-side scheduling required in Phase 1 (client-only implementation).

---

## 7. File Structure (Planned)

```
client/
└── src/
    ├── components/       # Shared UI components
    ├── pages/            # One file per page/route
    ├── hooks/            # Custom React hooks (useRides, useWeight, etc.)
    ├── utils/            # HR zone calc, calorie calc, date helpers
    ├── types/            # Shared TypeScript interfaces
    └── api/              # Fetch wrapper functions per resource

server/
└── src/
    ├── routes/           # One file per resource (rides, weight, bikes, user)
    ├── db/               # DB connection, schema init, query helpers
    ├── utils/            # HR zone calc, calorie calc (shared logic with client)
    └── types/            # TypeScript types for DB rows and API payloads
```
