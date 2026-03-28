import { Router, Request, Response } from 'express';
import { getDb } from '../db/database';
import { UserRow, UpdateUserPayload } from '../types';
import { isValidWeight, isPositiveInt } from '../utils/validate';

export const userRouter = Router();

// ─── GET /api/user ───────────────────────────────────────────────────────────
// Returns the single user's profile. ride_days is parsed from JSON string → array.
userRouter.get('/', (_req: Request, res: Response) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users').get() as UserRow | undefined;

  if (!user) {
    return res.status(404).json({
      error: 'No user profile found. Use PUT /api/user to create one.',
    });
  }

  return res.json({
    ...user,
    ride_days: JSON.parse(user.ride_days) as string[],
  });
});

// ─── PUT /api/user ───────────────────────────────────────────────────────────
// Upsert the user profile.
// - If no user exists: all required fields (name, age, weight_lbs, goal_weight) must be present.
// - If user exists: any subset of fields can be updated.
userRouter.put('/', (req: Request, res: Response) => {
  const db = getDb();
  const body = req.body as UpdateUserPayload;
  const existing = db.prepare('SELECT * FROM users').get() as UserRow | undefined;

  if (!existing) {
    // ── Creating the user profile for the first time ──
    const { name, age, weight_lbs, goal_weight, weekly_goal, ride_days } = body;

    // Required fields for initial setup
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'name is required.' });
    }
    if (!isPositiveInt(age) || (age as number) > 120) {
      return res.status(400).json({ error: 'age must be a positive integer ≤ 120.' });
    }
    if (!isValidWeight(weight_lbs)) {
      return res.status(400).json({ error: 'weight_lbs must be between 50 and 600 lbs.' });
    }
    if (!isValidWeight(goal_weight)) {
      return res.status(400).json({ error: 'goal_weight must be between 50 and 600 lbs.' });
    }

    // Optional fields — use defaults if not provided
    const resolvedWeeklyGoal =
      weekly_goal !== undefined
        ? isPositiveInt(weekly_goal) && weekly_goal <= 14
          ? weekly_goal
          : null
        : 3;
    if (resolvedWeeklyGoal === null) {
      return res.status(400).json({ error: 'weekly_goal must be a positive integer ≤ 14.' });
    }

    const resolvedRideDays = Array.isArray(ride_days)
      ? JSON.stringify(ride_days)
      : '["mon","wed","fri"]';

    const result = db
      .prepare(
        `INSERT INTO users (name, age, weight_lbs, goal_weight, weekly_goal, ride_days)
         VALUES (@name, @age, @weight_lbs, @goal_weight, @weekly_goal, @ride_days)`
      )
      .run({
        name: name.trim(),
        age,
        weight_lbs,
        goal_weight,
        weekly_goal: resolvedWeeklyGoal,
        ride_days: resolvedRideDays,
      });

    const created = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(result.lastInsertRowid) as UserRow;

    return res.status(201).json({
      ...created,
      ride_days: JSON.parse(created.ride_days) as string[],
    });
  }

  // ── Updating existing user profile ──
  const updates: Record<string, unknown> = { id: existing.id };
  const setClauses: string[] = ['updated_at = datetime(\'now\')'];

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      return res.status(400).json({ error: 'name must be a non-empty string.' });
    }
    setClauses.push('name = @name');
    updates.name = body.name.trim();
  }

  if (body.age !== undefined) {
    if (!isPositiveInt(body.age) || body.age > 120) {
      return res.status(400).json({ error: 'age must be a positive integer ≤ 120.' });
    }
    setClauses.push('age = @age');
    updates.age = body.age;
  }

  if (body.weight_lbs !== undefined) {
    if (!isValidWeight(body.weight_lbs)) {
      return res.status(400).json({ error: 'weight_lbs must be between 50 and 600 lbs.' });
    }
    setClauses.push('weight_lbs = @weight_lbs');
    updates.weight_lbs = body.weight_lbs;
  }

  if (body.goal_weight !== undefined) {
    if (!isValidWeight(body.goal_weight)) {
      return res.status(400).json({ error: 'goal_weight must be between 50 and 600 lbs.' });
    }
    setClauses.push('goal_weight = @goal_weight');
    updates.goal_weight = body.goal_weight;
  }

  if (body.weekly_goal !== undefined) {
    if (!isPositiveInt(body.weekly_goal) || body.weekly_goal > 14) {
      return res.status(400).json({ error: 'weekly_goal must be a positive integer ≤ 14.' });
    }
    setClauses.push('weekly_goal = @weekly_goal');
    updates.weekly_goal = body.weekly_goal;
  }

  if (body.ride_days !== undefined) {
    if (!Array.isArray(body.ride_days)) {
      return res.status(400).json({ error: 'ride_days must be an array.' });
    }
    setClauses.push('ride_days = @ride_days');
    updates.ride_days = JSON.stringify(body.ride_days);
  }

  db.prepare(`UPDATE users SET ${setClauses.join(', ')} WHERE id = @id`).run(updates);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(existing.id) as UserRow;
  return res.json({
    ...updated,
    ride_days: JSON.parse(updated.ride_days) as string[],
  });
});
