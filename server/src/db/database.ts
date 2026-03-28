import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Store the database file in server/data/ so it's easy to back up or inspect.
// The directory is created automatically if it doesn't exist.
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'bikes.db');

let db: Database.Database | null = null;

/**
 * Returns the singleton SQLite database connection.
 * Creates the connection on first call.
 */
export function getDb(): Database.Database {
  if (!db) {
    // Ensure the data directory exists before opening the file
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    db = new Database(DB_PATH);

    // Enable WAL mode for better concurrent read performance
    db.pragma('journal_mode = WAL');

    // Enforce foreign key constraints — SQLite disables them by default
    db.pragma('foreign_keys = ON');
  }

  return db;
}
