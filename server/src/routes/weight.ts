import { Router, Request, Response } from 'express';
import { getDb } from '../db/database';
import { WeightLogRow, CreateWeightLogPayload, UpdateWeightLogPayload } from '../types';
import { isValidDate, isValidWeight, isPositiveInt } from '../utils/validate';

export const weightRouter = Router();

// ─── GET /api/weight/latest ──────────────────────────────────────────────────
// Must be registered BEFORE /:id to prevent Express matching "latest" as an ID.
weightRouter.get('/latest', (_req: Request, res: Response) => {
  const db = getDb();

  const entry = db
    .prepare(
      `SELECT * FROM weight_logs
       WHERE deleted_at IS NULL
       ORDER BY date DESC, id DESC
       LIMIT 1`
    )
    .get() as WeightLogRow | undefined;

  if (!entry) {
    return res.status(404).json({ error: 'No weight entries found.' });
  }

  return res.json(entry);
});

// ─── GET /api/weight ─────────────────────────────────────────────────────────
// Returns weight log entries with optional date range filtering.
//
// Query params:
//   range — '7d' | '30d' | '90d' | 'all' (default: 'all')
//   from  — ISO date (overrides range if both provided)
//   to    — ISO date
weightRouter.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const { range, from, to } = req.query;

  const conditions: string[] = ['deleted_at IS NULL'];
  const params: Record<string, unknown> = {};

  // Explicit from/to take priority over the range shorthand
  if (typeof from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    conditions.push('date >= @from');
    params.from = from;
  } else if (typeof range === 'string' && range !== 'all') {
    // Map shorthand to SQLite date arithmetic
    const rangeMap: Record<string, string> = {
      '7d': "date('now', '-7 days')",
      '30d': "date('now', '-30 days')",
      '90d': "date('now', '-90 days')",
    };
    if (rangeMap[range]) {
      conditions.push(`date >= ${rangeMap[range]}`);
    }
  }

  if (typeof to === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    conditions.push('date <= @to');
    params.to = to;
  }

  const entries = db
    .prepare(
      `SELECT * FROM weight_logs
       WHERE ${conditions.join(' AND ')}
       ORDER BY date ASC`
    )
    .all(params) as WeightLogRow[];

  return res.json(entries);
});

// ─── GET /api/weight/:id ─────────────────────────────────────────────────────
weightRouter.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid weight log ID.' });
  }

  const entry = db
    .prepare('SELECT * FROM weight_logs WHERE id = ? AND deleted_at IS NULL')
    .get(id) as WeightLogRow | undefined;

  if (!entry) {
    return res.status(404).json({ error: 'Weight log entry not found.' });
  }

  return res.json(entry);
});

// ─── POST /api/weight ────────────────────────────────────────────────────────
weightRouter.post('/', (req: Request, res: Response) => {
  const db = getDb();
  const body = req.body as CreateWeightLogPayload;

  if (!isValidDate(body.date)) {
    return res.status(400).json({ error: 'date must be a valid ISO date (YYYY-MM-DD) and not in the future.' });
  }
  if (!isValidWeight(body.weight_lbs)) {
    return res.status(400).json({ error: 'weight_lbs must be between 50 and 600 lbs.' });
  }

  // The partial unique index (idx_weight_logs_date_active) prevents duplicate
  // active entries for the same date. Catch the SQLite constraint error gracefully.
  try {
    const result = db
      .prepare(
        `INSERT INTO weight_logs (date, weight_lbs, notes)
         VALUES (@date, @weight_lbs, @notes)`
      )
      .run({
        date: body.date,
        weight_lbs: body.weight_lbs,
        notes: body.notes ?? null,
      });

    const created = db
      .prepare('SELECT * FROM weight_logs WHERE id = ?')
      .get(result.lastInsertRowid) as WeightLogRow;

    return res.status(201).json(created);
  } catch (err: unknown) {
    // SQLite UNIQUE constraint violation — duplicate active entry for this date
    if (
      typeof err === 'object' &&
      err !== null &&
      'message' in err &&
      typeof (err as { message: unknown }).message === 'string' &&
      (err as { message: string }).message.includes('UNIQUE constraint failed')
    ) {
      return res.status(409).json({
        error: `An active weight entry for ${body.date} already exists. Delete or edit the existing entry first.`,
      });
    }
    throw err;
  }
});

// ─── PUT /api/weight/:id ─────────────────────────────────────────────────────
weightRouter.put('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid weight log ID.' });
  }

  const existing = db
    .prepare('SELECT * FROM weight_logs WHERE id = ? AND deleted_at IS NULL')
    .get(id) as WeightLogRow | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Weight log entry not found.' });
  }

  const body = req.body as UpdateWeightLogPayload;
  const updates: Record<string, unknown> = { id };
  const setClauses: string[] = [];

  if (body.date !== undefined) {
    if (!isValidDate(body.date)) {
      return res.status(400).json({ error: 'date must be a valid ISO date and not in the future.' });
    }
    setClauses.push('date = @date');
    updates.date = body.date;
  }

  if (body.weight_lbs !== undefined) {
    if (!isValidWeight(body.weight_lbs)) {
      return res.status(400).json({ error: 'weight_lbs must be between 50 and 600 lbs.' });
    }
    setClauses.push('weight_lbs = @weight_lbs');
    updates.weight_lbs = body.weight_lbs;
  }

  if (body.notes !== undefined) {
    setClauses.push('notes = @notes');
    updates.notes = body.notes ?? null;
  }

  if (setClauses.length === 0) {
    return res.status(400).json({ error: 'No fields provided to update.' });
  }

  try {
    db.prepare(`UPDATE weight_logs SET ${setClauses.join(', ')} WHERE id = @id`).run(updates);
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'message' in err &&
      typeof (err as { message: unknown }).message === 'string' &&
      (err as { message: string }).message.includes('UNIQUE constraint failed')
    ) {
      return res.status(409).json({
        error: 'An active weight entry for that date already exists.',
      });
    }
    throw err;
  }

  const updated = db
    .prepare('SELECT * FROM weight_logs WHERE id = ?')
    .get(id) as WeightLogRow;

  return res.json(updated);
});

// ─── DELETE /api/weight/:id ──────────────────────────────────────────────────
// Soft-delete only. Sets deleted_at = now.
weightRouter.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const id = Number(req.params.id);

  if (!isPositiveInt(id)) {
    return res.status(400).json({ error: 'Invalid weight log ID.' });
  }

  const existing = db
    .prepare('SELECT id FROM weight_logs WHERE id = ? AND deleted_at IS NULL')
    .get(id) as { id: number } | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Weight log entry not found.' });
  }

  db.prepare(`UPDATE weight_logs SET deleted_at = datetime('now') WHERE id = ?`).run(id);

  return res.json({ message: 'Weight log entry deleted successfully.' });
});
