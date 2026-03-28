import { Router } from 'express';
import { getDb } from '../db/database';

export const healthRouter = Router();

// GET /api/health — confirms the server and database are operational
healthRouter.get('/health', (_req, res) => {
  try {
    const db = getDb();

    // Verify each table exists by querying sqlite_master
    const tables = db
      .prepare(
        `SELECT name FROM sqlite_master
         WHERE type = 'table' AND name IN ('users', 'rides', 'weight_logs', 'bikes')
         ORDER BY name`
      )
      .all() as { name: string }[];

    const tableNames = tables.map((t) => t.name);

    res.json({
      status: 'ok',
      database: 'connected',
      tables: tableNames,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: String(err) });
  }
});
