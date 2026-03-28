import { Request, Response, Router } from 'express';
import { getDb } from '../db/database';
import {
  BikeRow,
  CreateRidePayload,
  RideRow,
  RideWithBikeName,
  UpdateRidePayload,
  UserRow,
} from '../types';
import { calculateCalories } from '../utils/calories';
import { calculateHrZone } from '../utils/hrZone';
import {
  isPositiveInt,
  isValidDate,
  isValidDistance,
  isValidDuration,
  isValidEffortRating,
  isValidHr,
  isValidResistanceLevel,
} from '../utils/validate';

export const ridesRouter = Router();

const SHARED_RIDE_UPDATE_FIELDS = [
  'date',
  'duration_minutes',
  'distance_miles',
  'avg_hr',
  'max_hr',
  'effort_rating',
  'notes',
] as const;

const ROAD_RIDE_UPDATE_FIELDS = new Set<string>([
  ...SHARED_RIDE_UPDATE_FIELDS,
  'elevation_ft',
  'strava_url',
]);

const STATIONARY_RIDE_UPDATE_FIELDS = new Set<string>([
  ...SHARED_RIDE_UPDATE_FIELDS,
  'resistance_level',
]);

function findUnsupportedRideField(
  body: Record<string, unknown>,
  bikeType: RideRow['bike_type']
): string | null {
  const allowedFields =
    bikeType === 'road' ? ROAD_RIDE_UPDATE_FIELDS : STATIONARY_RIDE_UPDATE_FIELDS;

  for (const field of Object.keys(body)) {
    if (!allowedFields.has(field)) {
      return field;
    }
  }

  return null;
}

// GET /api/rides
// List rides with optional filters and pagination.
ridesRouter.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const { bikeType, from, to, zone, page = '1', limit = '20' } = req.query;

  const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

  const conditions: string[] = ['r.deleted_at IS NULL'];
  const params: Record<string, unknown> = { limit: limitNum, offset };

  if (bikeType === 'road' || bikeType === 'stationary') {
    conditions.push('r.bike_type = @bikeType');
    params.bikeType = bikeType;
  }
  if (typeof from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    conditions.push('r.date >= @from');
    params.from = from;
  }
  if (typeof to === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    conditions.push('r.date <= @to');
    params.to = to;
  }
  if (zone !== undefined) {
    const zoneNum = parseInt(zone as string, 10);
    if (zoneNum >= 1 && zoneNum <= 5) {
      conditions.push('r.hr_zone = @zone');
      params.zone = zoneNum;
    }
  }

  const whereClause = conditions.join(' AND ');

  const rides = db
    .prepare(
      `SELECT r.*, b.name AS bike_name
       FROM rides r
       LEFT JOIN bikes b ON r.bike_id = b.id
       WHERE ${whereClause}
       ORDER BY r.date DESC, r.id DESC
       LIMIT @limit OFFSET @offset`
    )
    .all(params) as RideWithBikeName[];

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM rides r WHERE ${whereClause}`)
    .get(params) as { total: number };

  return res.json({
    data: rides,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      total_pages: Math.ceil(total / limitNum),
    },
  });
});

// GET /api/rides/:id
ridesRouter.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid ride ID.' });
  }

  const ride = db
    .prepare(
      `SELECT r.*, b.name AS bike_name
       FROM rides r
       LEFT JOIN bikes b ON r.bike_id = b.id
       WHERE r.id = ? AND r.deleted_at IS NULL`
    )
    .get(id) as RideWithBikeName | undefined;

  if (!ride) {
    return res.status(404).json({ error: 'Ride not found.' });
  }

  return res.json(ride);
});

// POST /api/rides
// Validate inputs, compute hr_zone + calories_burned, then insert.
ridesRouter.post('/', (req: Request, res: Response) => {
  const db = getDb();
  const body = req.body as CreateRidePayload;

  if (!isPositiveInt(body.bike_id)) {
    return res.status(400).json({ error: 'bike_id must be a positive integer.' });
  }
  if (!isValidDate(body.date)) {
    return res
      .status(400)
      .json({ error: 'date must be a valid ISO date (YYYY-MM-DD) and not in the future.' });
  }
  if (!isValidDuration(body.duration_minutes)) {
    return res
      .status(400)
      .json({ error: 'duration_minutes must be a positive integer <= 600.' });
  }
  if (!isValidHr(body.avg_hr)) {
    return res
      .status(400)
      .json({ error: 'avg_hr must be an integer between 40 and 220 bpm.' });
  }
  if (!isValidHr(body.max_hr)) {
    return res
      .status(400)
      .json({ error: 'max_hr must be an integer between 40 and 220 bpm.' });
  }
  if (body.max_hr < body.avg_hr) {
    return res.status(400).json({ error: 'max_hr must be >= avg_hr.' });
  }
  if (!isValidEffortRating(body.effort_rating)) {
    return res
      .status(400)
      .json({ error: 'effort_rating must be an integer between 1 and 10.' });
  }

  const bike = db
    .prepare('SELECT * FROM bikes WHERE id = ? AND deleted_at IS NULL')
    .get(body.bike_id) as BikeRow | undefined;

  if (!bike) {
    return res.status(400).json({ error: `Bike with id ${body.bike_id} not found.` });
  }

  if (bike.type === 'road') {
    if (!isValidDistance(body.distance_miles)) {
      return res
        .status(400)
        .json({ error: 'distance_miles is required for road rides and must be > 0.' });
    }
    if (body.resistance_level !== undefined && body.resistance_level !== null) {
      return res
        .status(400)
        .json({ error: 'resistance_level is only valid for stationary rides.' });
    }
  }

  if (bike.type === 'stationary') {
    if (!isValidResistanceLevel(body.resistance_level)) {
      return res.status(400).json({
        error: 'resistance_level is required for stationary rides and must be 1-100.',
      });
    }
    if (
      body.distance_miles !== undefined &&
      body.distance_miles !== null &&
      !isValidDistance(body.distance_miles)
    ) {
      return res.status(400).json({ error: 'distance_miles must be > 0 when provided.' });
    }
    if (body.elevation_ft !== undefined) {
      return res.status(400).json({ error: 'elevation_ft is only valid for road rides.' });
    }
    if (body.strava_url !== undefined) {
      return res.status(400).json({ error: 'strava_url is only valid for road rides.' });
    }
  }

  const user = db.prepare('SELECT * FROM users').get() as UserRow | undefined;
  if (!user) {
    return res.status(400).json({ error: 'No user profile found. Set up your profile first.' });
  }

  // HR zone uses avg HR and the user's estimated max HR from age.
  const hrZone = calculateHrZone(body.avg_hr, user.age);
  // Calories use the MET formula with the user's current weight.
  const caloriesBurned = calculateCalories(
    body.duration_minutes,
    body.effort_rating,
    user.weight_lbs
  );

  const result = db
    .prepare(
      `INSERT INTO rides (
         bike_id, bike_type, date, duration_minutes, distance_miles,
         elevation_ft, resistance_level, avg_hr, max_hr, hr_zone,
         effort_rating, calories_burned, strava_url, notes
       ) VALUES (
         @bike_id, @bike_type, @date, @duration_minutes, @distance_miles,
         @elevation_ft, @resistance_level, @avg_hr, @max_hr, @hr_zone,
         @effort_rating, @calories_burned, @strava_url, @notes
       )`
    )
    .run({
      bike_id: body.bike_id,
      bike_type: bike.type,
      date: body.date,
      duration_minutes: body.duration_minutes,
      distance_miles: body.distance_miles ?? null,
      elevation_ft: body.elevation_ft ?? null,
      resistance_level: body.resistance_level ?? null,
      avg_hr: body.avg_hr,
      max_hr: body.max_hr,
      hr_zone: hrZone,
      effort_rating: body.effort_rating,
      calories_burned: caloriesBurned,
      strava_url: body.strava_url ?? null,
      notes: body.notes ?? null,
    });

  const created = db
    .prepare(
      `SELECT r.*, b.name AS bike_name
       FROM rides r LEFT JOIN bikes b ON r.bike_id = b.id
       WHERE r.id = ?`
    )
    .get(result.lastInsertRowid) as RideWithBikeName;

  return res.status(201).json(created);
});

// PUT /api/rides/:id
// Update an existing ride and recompute derived fields.
ridesRouter.put('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid ride ID.' });
  }

  const existing = db
    .prepare('SELECT * FROM rides WHERE id = ? AND deleted_at IS NULL')
    .get(id) as RideRow | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Ride not found.' });
  }

  const body = req.body as UpdateRidePayload & Record<string, unknown>;
  const unsupportedField = findUnsupportedRideField(body, existing.bike_type);

  if (unsupportedField) {
    return res.status(400).json({
      error: `${unsupportedField} cannot be updated for a ${existing.bike_type} ride.`,
    });
  }

  const mergedRide = {
    date: body.date ?? existing.date,
    duration_minutes: body.duration_minutes ?? existing.duration_minutes,
    distance_miles:
      body.distance_miles !== undefined ? body.distance_miles : existing.distance_miles,
    elevation_ft:
      body.elevation_ft !== undefined ? body.elevation_ft : existing.elevation_ft,
    resistance_level:
      body.resistance_level !== undefined
        ? body.resistance_level
        : existing.resistance_level,
    avg_hr: body.avg_hr ?? existing.avg_hr,
    max_hr: body.max_hr ?? existing.max_hr,
    effort_rating: body.effort_rating ?? existing.effort_rating,
    strava_url: body.strava_url !== undefined ? body.strava_url : existing.strava_url,
    notes: body.notes !== undefined ? body.notes : existing.notes,
  };

  if (!isValidDate(mergedRide.date)) {
    return res.status(400).json({ error: 'date must be a valid ISO date and not in the future.' });
  }
  if (!isValidDuration(mergedRide.duration_minutes)) {
    return res.status(400).json({ error: 'duration_minutes must be a positive integer <= 600.' });
  }
  if (!isValidHr(mergedRide.avg_hr)) {
    return res.status(400).json({ error: 'avg_hr must be 40-220 bpm.' });
  }
  if (!isValidHr(mergedRide.max_hr)) {
    return res.status(400).json({ error: 'max_hr must be 40-220 bpm.' });
  }
  if (mergedRide.max_hr < mergedRide.avg_hr) {
    return res.status(400).json({ error: 'max_hr must be >= avg_hr.' });
  }
  if (!isValidEffortRating(mergedRide.effort_rating)) {
    return res.status(400).json({ error: 'effort_rating must be 1-10.' });
  }

  if (existing.bike_type === 'road') {
    if (!isValidDistance(mergedRide.distance_miles)) {
      return res.status(400).json({
        error: 'distance_miles is required for road rides and must be > 0.',
      });
    }
  }

  if (existing.bike_type === 'stationary') {
    if (!isValidResistanceLevel(mergedRide.resistance_level)) {
      return res.status(400).json({
        error: 'resistance_level is required for stationary rides and must be 1-100.',
      });
    }
    if (
      mergedRide.distance_miles !== null &&
      mergedRide.distance_miles !== undefined &&
      !isValidDistance(mergedRide.distance_miles)
    ) {
      return res.status(400).json({ error: 'distance_miles must be > 0 when provided.' });
    }
  }

  const updates: Record<string, unknown> = { id };
  const setClauses: string[] = [];

  if (body.date !== undefined) {
    setClauses.push('date = @date');
    updates.date = mergedRide.date;
  }
  if (body.duration_minutes !== undefined) {
    setClauses.push('duration_minutes = @duration_minutes');
    updates.duration_minutes = mergedRide.duration_minutes;
  }
  if (body.distance_miles !== undefined) {
    setClauses.push('distance_miles = @distance_miles');
    updates.distance_miles = mergedRide.distance_miles ?? null;
  }
  if (body.elevation_ft !== undefined) {
    setClauses.push('elevation_ft = @elevation_ft');
    updates.elevation_ft = mergedRide.elevation_ft ?? null;
  }
  if (body.resistance_level !== undefined) {
    setClauses.push('resistance_level = @resistance_level');
    updates.resistance_level = mergedRide.resistance_level ?? null;
  }
  if (body.avg_hr !== undefined) {
    setClauses.push('avg_hr = @avg_hr');
    updates.avg_hr = mergedRide.avg_hr;
  }
  if (body.max_hr !== undefined) {
    setClauses.push('max_hr = @max_hr');
    updates.max_hr = mergedRide.max_hr;
  }
  if (body.effort_rating !== undefined) {
    setClauses.push('effort_rating = @effort_rating');
    updates.effort_rating = mergedRide.effort_rating;
  }
  if (body.strava_url !== undefined) {
    setClauses.push('strava_url = @strava_url');
    updates.strava_url = mergedRide.strava_url ?? null;
  }
  if (body.notes !== undefined) {
    setClauses.push('notes = @notes');
    updates.notes = mergedRide.notes ?? null;
  }

  if (setClauses.length === 0) {
    return res.status(400).json({ error: 'No fields provided to update.' });
  }

  const user = db.prepare('SELECT * FROM users').get() as UserRow | undefined;
  if (!user) {
    return res.status(400).json({ error: 'No user profile found.' });
  }

  setClauses.push('hr_zone = @hr_zone');
  updates.hr_zone = calculateHrZone(mergedRide.avg_hr, user.age);

  setClauses.push('calories_burned = @calories_burned');
  updates.calories_burned = calculateCalories(
    mergedRide.duration_minutes,
    mergedRide.effort_rating,
    user.weight_lbs
  );

  db.prepare(`UPDATE rides SET ${setClauses.join(', ')} WHERE id = @id`).run(updates);

  const updated = db
    .prepare(
      `SELECT r.*, b.name AS bike_name
       FROM rides r LEFT JOIN bikes b ON r.bike_id = b.id
       WHERE r.id = ?`
    )
    .get(id) as RideWithBikeName;

  return res.json(updated);
});

// DELETE /api/rides/:id
// Soft-delete only. Sets deleted_at = now.
ridesRouter.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid ride ID.' });
  }

  const existing = db
    .prepare('SELECT id FROM rides WHERE id = ? AND deleted_at IS NULL')
    .get(id) as { id: number } | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Ride not found.' });
  }

  db.prepare(`UPDATE rides SET deleted_at = datetime('now') WHERE id = ?`).run(id);

  return res.json({ message: 'Ride deleted successfully.' });
});
