import { Router, Request, Response } from 'express';
import { getDb } from '../db/database';
import { BikeRow, BikeWithStats, CreateBikePayload, UpdateBikePayload } from '../types';
import { isValidIsoDate, isPositiveInt } from '../utils/validate';

export const bikesRouter = Router();

// ─── GET /api/bikes ──────────────────────────────────────────────────────────
// Returns all active bikes with computed total_miles and total_rides.
bikesRouter.get('/', (_req: Request, res: Response) => {
  const db = getDb();

  // LEFT JOIN the rides aggregate so we get 0 for bikes with no rides yet
  const bikes = db
    .prepare(
      `SELECT
         b.*,
         COALESCE(SUM(r.distance_miles), 0) AS total_miles,
         COUNT(r.id) AS total_rides
       FROM bikes b
       LEFT JOIN rides r ON r.bike_id = b.id AND r.deleted_at IS NULL
       WHERE b.deleted_at IS NULL
       GROUP BY b.id
       ORDER BY b.created_at ASC`
    )
    .all() as BikeWithStats[];

  return res.json(bikes);
});

// ─── GET /api/bikes/:id ──────────────────────────────────────────────────────
bikesRouter.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid bike ID.' });
  }

  const bike = db
    .prepare(
      `SELECT
         b.*,
         COALESCE(SUM(r.distance_miles), 0) AS total_miles,
         COUNT(r.id) AS total_rides
       FROM bikes b
       LEFT JOIN rides r ON r.bike_id = b.id AND r.deleted_at IS NULL
       WHERE b.deleted_at IS NULL AND b.id = ?
       GROUP BY b.id`
    )
    .get(id) as BikeWithStats | undefined;

  if (!bike) {
    return res.status(404).json({ error: 'Bike not found.' });
  }

  return res.json(bike);
});

// ─── POST /api/bikes ─────────────────────────────────────────────────────────
bikesRouter.post('/', (req: Request, res: Response) => {
  const db = getDb();
  const body = req.body as CreateBikePayload;

  // Validate required fields
  if (typeof body.name !== 'string' || body.name.trim() === '') {
    return res.status(400).json({ error: 'name is required.' });
  }
  if (body.type !== 'road' && body.type !== 'stationary') {
    return res.status(400).json({ error: 'type must be "road" or "stationary".' });
  }
  if (body.purchase_date !== undefined && !isValidIsoDate(body.purchase_date)) {
    return res.status(400).json({ error: 'purchase_date must be a valid ISO date (YYYY-MM-DD).' });
  }

  const result = db
    .prepare(
      `INSERT INTO bikes (name, type, brand, model, purchase_date, maintenance_notes)
       VALUES (@name, @type, @brand, @model, @purchase_date, @maintenance_notes)`
    )
    .run({
      name: body.name.trim(),
      type: body.type,
      brand: body.brand ?? null,
      model: body.model ?? null,
      purchase_date: body.purchase_date ?? null,
      maintenance_notes: body.maintenance_notes ?? null,
    });

  const created = db
    .prepare('SELECT * FROM bikes WHERE id = ?')
    .get(result.lastInsertRowid) as BikeRow;

  return res.status(201).json({ ...created, total_miles: 0, total_rides: 0 });
});

// ─── PUT /api/bikes/:id ──────────────────────────────────────────────────────
bikesRouter.put('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid bike ID.' });
  }

  const existing = db
    .prepare('SELECT * FROM bikes WHERE id = ? AND deleted_at IS NULL')
    .get(id) as BikeRow | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Bike not found.' });
  }

  const body = req.body as UpdateBikePayload;
  const updates: Record<string, unknown> = { id };
  const setClauses: string[] = [];

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      return res.status(400).json({ error: 'name must be a non-empty string.' });
    }
    setClauses.push('name = @name');
    updates.name = body.name.trim();
  }

  if (body.type !== undefined) {
    if (body.type !== 'road' && body.type !== 'stationary') {
      return res.status(400).json({ error: 'type must be "road" or "stationary".' });
    }
    setClauses.push('type = @type');
    updates.type = body.type;
  }

  if (body.brand !== undefined) {
    setClauses.push('brand = @brand');
    updates.brand = body.brand ?? null;
  }

  if (body.model !== undefined) {
    setClauses.push('model = @model');
    updates.model = body.model ?? null;
  }

  if (body.purchase_date !== undefined) {
    if (body.purchase_date !== null && !isValidIsoDate(body.purchase_date)) {
      return res.status(400).json({ error: 'purchase_date must be a valid ISO date (YYYY-MM-DD).' });
    }
    setClauses.push('purchase_date = @purchase_date');
    updates.purchase_date = body.purchase_date ?? null;
  }

  if (body.maintenance_notes !== undefined) {
    setClauses.push('maintenance_notes = @maintenance_notes');
    updates.maintenance_notes = body.maintenance_notes ?? null;
  }

  if (setClauses.length === 0) {
    return res.status(400).json({ error: 'No fields provided to update.' });
  }

  db.prepare(`UPDATE bikes SET ${setClauses.join(', ')} WHERE id = @id`).run(updates);

  const updated = db
    .prepare(
      `SELECT b.*,
              COALESCE(SUM(r.distance_miles), 0) AS total_miles,
              COUNT(r.id) AS total_rides
       FROM bikes b
       LEFT JOIN rides r ON r.bike_id = b.id AND r.deleted_at IS NULL
       WHERE b.id = ?
       GROUP BY b.id`
    )
    .get(id) as BikeWithStats;

  return res.json(updated);
});

// ─── DELETE /api/bikes/:id ───────────────────────────────────────────────────
// Soft-delete only. Sets deleted_at = now. Linked rides are unaffected.
bikesRouter.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid bike ID.' });
  }

  const existing = db
    .prepare('SELECT id FROM bikes WHERE id = ? AND deleted_at IS NULL')
    .get(id) as { id: number } | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Bike not found.' });
  }

  db.prepare(`UPDATE bikes SET deleted_at = datetime('now') WHERE id = ?`).run(id);

  return res.json({ message: 'Bike archived successfully.' });
});
