# Product Requirements Document
## Bike Riding & Weight Loss Tracker

**Version:** 1.0
**Status:** Draft
**Last Updated:** 2026-03-20

---

## 1. Purpose & Goals

This is a personal, single-user web app designed to help a beginner cyclist:

1. **Track cycling performance** across two bikes (road + stationary) to build an aerobic base.
2. **Monitor weight loss progress** with trend analysis and goal projection.
3. **Stay consistent** through streak tracking, nudges, and visual accountability tools.
4. **Understand effort** by mapping heart rate data (from Apple Watch) to training zones.

The app is not a social platform. It is a focused personal dashboard — fast to log, easy to review.

---

## 2. User Profile

- **Single user** (no authentication required beyond basic setup)
- Beginner cyclist focused on aerobic base building (Zone 2 training)
- Owns 2 bikes:
  - **Road Bike** — used outdoors; also logs to Strava
  - **Stationary Bike** — used indoors; manual data entry only
- Uses Apple Watch for heart rate during rides
- **Weekly ride goal:** 3 rides per week
- Interested in weight loss alongside cycling

---

## 3. Modules

### 3.1 Ride Logger

The core feature. Allows logging a ride for either bike type.

#### Road Bike Fields
| Field            | Type    | Required | Notes                               |
|------------------|---------|----------|-------------------------------------|
| Date             | Date    | Yes      | Cannot be a future date             |
| Bike             | Select  | Yes      | Defaults to road bike               |
| Distance (miles) | Number  | Yes      | Must be > 0                         |
| Duration         | Time    | Yes      | HH:MM format                        |
| Elevation (ft)   | Number  | No       | Gain in feet                        |
| Avg Heart Rate   | Number  | Yes      | 40–220 bpm                          |
| Max Heart Rate   | Number  | Yes      | 40–220 bpm; must be ≥ avg HR        |
| Effort (1–10)    | Slider  | Yes      | Perceived exertion                  |
| Notes            | Text    | No       | Free-form                           |
| Strava URL       | URL     | No       | Optional link to Strava activity    |

#### Stationary Bike Fields
| Field                | Type    | Required | Notes                             |
|----------------------|---------|----------|-----------------------------------|
| Date                 | Date    | Yes      | Cannot be a future date           |
| Bike                 | Select  | Yes      | Defaults to stationary bike       |
| Duration             | Time    | Yes      | HH:MM format                      |
| Resistance Level     | Number  | Yes      | Positive integer (e.g., 1–100)   |
| Est. Distance (mi)   | Number  | No       | As shown on the bike display      |
| Avg Heart Rate       | Number  | Yes      | 40–220 bpm                        |
| Max Heart Rate       | Number  | Yes      | 40–220 bpm; must be ≥ avg HR      |
| Effort (1–10)        | Slider  | Yes      | Perceived exertion                |
| Notes                | Text    | No       | Free-form                         |

#### Computed Fields (auto-calculated, not user-entered)
- **HR Zone** — Zone 1–5 based on avg HR and user age (see data-rules.md)
- **Calories Burned** — MET-based estimate using duration + effort + user weight
- **Pace** — For road rides: duration / distance (min/mile)

#### Ride List & Detail
- Paginated list of all rides, sorted by date descending
- Filter by bike type, date range, HR zone
- Click any ride to view full detail
- Edit and soft-delete from detail view

---

### 3.2 Weight Log

Track body weight over time to visualize progress toward a goal weight.

#### Log Entry Fields
| Field       | Type   | Required | Notes                        |
|-------------|--------|----------|------------------------------|
| Date        | Date   | Yes      | Cannot be a future date      |
| Weight (lbs)| Number | Yes      | Must be > 0                  |
| Notes       | Text   | No       | e.g., "post-ride", "morning" |

#### Weight Chart
- Line chart (Recharts) showing weight over time
- Overlay a horizontal **goal weight line**
- Display a **linear trend line** (rolling average or least-squares fit)
- Show **projected arrival date** at goal weight based on current trend
- Toggle: 7-day / 30-day / 90-day / All Time view

---

### 3.3 Equipment Tracker

Keep a record of each bike and its usage/maintenance history.

#### Bike Record Fields
| Field             | Type   | Notes                                    |
|-------------------|--------|------------------------------------------|
| Name              | Text   | e.g., "Trek Road Bike", "Indoor Trainer" |
| Type              | Select | 'road' or 'stationary'                  |
| Brand             | Text   | Optional                                 |
| Model             | Text   | Optional                                 |
| Purchase Date     | Date   | Optional                                 |
| Total Miles       | Number | Computed from all linked ride logs       |
| Maintenance Notes | Text   | Free-form log of service/repairs         |

#### Equipment Dashboard
- Card per bike showing name, type, total miles ridden
- Total rides count linked to each bike
- Maintenance notes visible inline; editable

---

### 3.4 Dashboard

The home screen. Provides an at-a-glance view of performance and consistency.

#### Dashboard Widgets

**This Week**
- Rides completed this week vs. goal (e.g., "2 / 3 rides")
- Visual progress bar
- Nudge warning if behind on the weekly goal

**Streak Tracker**
- Current streak: consecutive weeks where ≥ 3 rides were completed
- Best streak ever
- Visual flame icon or similar indicator

**Personal Bests Wall**
- Longest ride (miles)
- Longest duration
- Highest elevation gain (road)
- Most calories burned in a single ride
- Lowest avg HR for a ride ≥ 30 min (aerobic efficiency marker)

**Recent Rides**
- Last 5 rides with date, bike, distance/duration, HR zone

**Weight Summary**
- Current weight vs. goal
- Weight change this month
- Projected arrival date at goal

**HR Zone Breakdown**
- Pie or bar chart of ride time spent in each zone (all time or last 30 days)

---

## 4. Heart Rate Zone System

Zones are calculated based on estimated max heart rate:

```
maxHR = 220 - userAge
```

| Zone | Name          | % of Max HR  | Training Focus               |
|------|---------------|--------------|------------------------------|
| 1    | Recovery      | < 60%        | Active recovery              |
| 2    | Aerobic Base  | 60% – 70%   | Fat burning, base building   |
| 3    | Tempo         | 70% – 80%   | Sustained effort             |
| 4    | Threshold     | 80% – 90%   | Race pace, hard intervals    |
| 5    | VO2 Max       | > 90%        | Maximum effort               |

The app should encourage Zone 2 riding given the user's beginner aerobic base goal.
Display a note when avg HR falls in Zone 2: "Great aerobic base ride!"

---

## 5. Nudge & Notification System

### 5.1 Dashboard Visual Nudges
- If fewer than 3 rides have been logged in the current week, show a banner:
  > "You've done X ride(s) this week. Ride goal: 3. Keep it up!"
- Color-coded: green (on track), yellow (1 ride behind), red (2+ rides behind)
- Dismissible per session

### 5.2 Browser Push Notifications
- User can select preferred ride days (e.g., Mon / Wed / Fri)
- On those days, if no ride has been logged yet, send a browser push notification:
  > "Today is a ride day! Ready to get on the bike?"
- Notifications are scheduled via the browser Notification API + a local service worker
- User can enable/disable in settings

### 5.3 Weekly Email Summary (Phase 2)
- Sent every Monday morning
- Contains: rides last week, total miles, avg HR, weight change, streak status
- Requires email setup (SMTP or transactional email service) — deferred to Phase 2

---

## 6. Calorie Estimation

```
calories = duration_minutes × (MET × 3.5 × weight_kg) / 200
weight_kg = weight_lbs / 2.205
```

MET values by effort rating:

| Effort | MET  |
|--------|------|
| 1–2    | 4.0  |
| 3–4    | 6.0  |
| 5–6    | 8.0  |
| 7–8    | 10.0 |
| 9–10   | 12.0 |

Displayed as an integer (rounded). Labeled clearly as "estimated."

---

## 7. Streak Tracker Logic

- A **week** is defined as Monday–Sunday.
- A week is "completed" if ≥ 3 rides were logged during that Monday–Sunday window.
- **Current streak** = number of consecutive completed weeks up to and including the most recent completed week.
- If the current week is still in progress, it does not break the streak — it is shown as "in progress."
- If a week is missed (< 3 rides), the streak resets to 0.

---

## 8. Phase 1 vs. Phase 2

### Phase 1 (Current Scope)
- [x] Manual ride logging (road + stationary)
- [x] Weight log with chart + goal projection
- [x] Equipment tracker
- [x] Dashboard with all widgets
- [x] HR zone calculation and display
- [x] Calorie estimation
- [x] Streak tracker
- [x] Personal bests wall
- [x] Dashboard visual nudges
- [x] Browser push notifications on ride days

### Phase 2 (Future — Not In Active Development)

> These items are explicitly out of scope for the current build. They are documented here
> for future reference only. Do not implement any of these without a deliberate decision
> to start Phase 2 work.

- [ ] Strava API sync — auto-import road rides from Strava
- [ ] Weekly email summary (SMTP integration)
- [ ] Mobile PWA optimizations
- [ ] Export data to CSV
- [ ] Multi-user support / authentication

---

## 9. Non-Requirements (Out of Scope)

- No social features (no sharing, no leaderboards)
- No GPS map display
- No real-time data — all entries are manual in Phase 1
- No integration with Apple Health or Apple Watch directly (HR is entered manually)
- No paid/subscription tier

---

## 10. Success Metrics (Personal)

- Logging at least 3 rides per week consistently
- Maintaining a weekly streak for 4+ consecutive weeks
- Visible downward trend in weight chart over 30–60 days
- Majority of rides in Zone 2 (aerobic base building)
