import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './db/init';
import { healthRouter } from './routes/health';
import { userRouter } from './routes/user';
import { bikesRouter } from './routes/bikes';
import { ridesRouter } from './routes/rides';
import { weightRouter } from './routes/weight';
import { dashboardRouter } from './routes/dashboard';

const app = express();
const PORT = 3001;

// Allow requests from the Vite dev server during development
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Initialize the SQLite database and create tables + indexes on first run
initializeDatabase();

// ── Routes (all prefixed with /api) ──────────────────────────────────────────
app.use('/api', healthRouter);
app.use('/api/user', userRouter);
app.use('/api/bikes', bikesRouter);
app.use('/api/rides', ridesRouter);
app.use('/api/weight', weightRouter);
app.use('/api/dashboard', dashboardRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
