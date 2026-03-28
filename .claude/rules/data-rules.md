# Data Rules

These rules govern how data is stored, validated, and queried in this project.

---

## Soft Deletes Only

- **Never hard-delete records from the database.**
- All tables that contain user-generated data (`rides`, `weight_logs`, `bikes`) have
  a `deleted_at` column (TEXT, ISO timestamp, nullable).
- To "delete" a record: set `deleted_at = current ISO timestamp`.
- All SELECT queries must include `WHERE deleted_at IS NULL` by default.
- Only restore records (set `deleted_at = NULL`) if explicitly requested by the user.

---

## Input Validation (Server-Side)

All inputs must be validated in Express route handlers before touching the database.
Return a `400 Bad Request` with a descriptive message if validation fails.

### Heart Rate
- `avg_hr` and `max_hr` must be integers between **40 and 220 bpm** (inclusive).
- `max_hr` must be ≥ `avg_hr` when both are provided.

### Weight
- `weight_lbs` must be a positive number greater than **0**.
- Reasonable range for validation: **50–600 lbs** — reject values outside this range
  with a clear error message.

### Distance
- `distance_miles` must be a positive number greater than **0**.
- For stationary bikes this is an estimated value; still must be > 0 if provided.

### Duration
- `duration_minutes` must be a positive integer greater than **0**.
- Reasonable cap: **600 minutes** (10 hours) — flag anything above this.

### Effort Rating
- `effort_rating` must be an integer between **1 and 10** (inclusive).

### Resistance Level (Stationary Bike)
- `resistance_level` must be a positive integer.
- Typical range: **1–100** — validate accordingly.

### Dates
- All dates must be valid ISO 8601 format (`YYYY-MM-DD`).
- Do not allow future dates for ride logs or weight logs.

---

## Units

- **Weight is always stored in pounds (lbs).** Never store kilograms.
- **Distance is always stored in miles.** Never store kilometers.
- **Duration is always stored in minutes** (integer).
- **Elevation is stored in feet** (integer).
- **Heart rate is stored in beats per minute (bpm)** (integer).

---

## Heart Rate Zones

HR zones are calculated per-ride based on the user's **max heart rate**, estimated as:

```
maxHR = 220 - userAge
```

| Zone | Name          | % of Max HR  |
|------|---------------|--------------|
| 1    | Recovery      | < 60%        |
| 2    | Aerobic Base  | 60% – 70%   |
| 3    | Tempo         | 70% – 80%   |
| 4    | Threshold     | 80% – 90%   |
| 5    | VO2 Max       | > 90%        |

- Zone is determined by `avg_hr`.
- Store the computed zone alongside the ride for fast querying (denormalized is fine here).

---

## Calorie Estimation

Use the following formula to estimate calories burned (MET-based approximation):

```
calories = duration_minutes * (MET * 3.5 * weight_kg) / 200
```

Where:
- `weight_kg = weight_lbs / 2.205`
- MET values by effort rating:

| Effort (1–10) | MET  |
|---------------|------|
| 1–2           | 4.0  |
| 3–4           | 6.0  |
| 5–6           | 8.0  |
| 7–8           | 10.0 |
| 9–10          | 12.0 |

- Store `calories_burned` as a rounded integer on the ride record.
- Always recalculate if `duration_minutes`, `effort_rating`, or user weight changes.

---

## Data Integrity

- `bike_id` on a ride must reference a valid, non-deleted bike record.
- `bike_type` on a ride must match the `type` field of the referenced bike.
- Road-bike-only fields (`elevation_ft`, `strava_url`) should be `NULL` for stationary rides.
- Stationary-bike-only fields (`resistance_level`) should be `NULL` for road rides.
