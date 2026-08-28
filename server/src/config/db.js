import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let sqlInstance = null;
let dbInstance = null;
let dbFilePath = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  if (!sqlInstance) {
    sqlInstance = await initSqlJs();
  }

  // Resolve absolute DB path
  dbFilePath = path.isAbsolute(env.DB_PATH)
    ? env.DB_PATH
    : path.resolve(__dirname, '../../', env.DB_PATH);

  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    dbInstance = new sqlInstance.Database(fileBuffer);
  } else {
    dbInstance = new sqlInstance.Database();
    // Save new empty db to disk
    const data = dbInstance.export();
    fs.writeFileSync(dbFilePath, Buffer.from(data));
  }

  // Enable foreign keys
  dbInstance.run('PRAGMA foreign_keys = ON;');

  // Ensure latest tables exist
  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS chat_feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NULLABLE REFERENCES users(id) ON DELETE SET NULL,
      question TEXT NOT NULL,
      rating TEXT NOT NULL CHECK(rating IN ('helpful', 'unhelpful')),
      comment TEXT NULLABLE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  return dbInstance;

}

export function saveDb() {
  if (dbInstance && dbFilePath) {
    const data = dbInstance.export();
    fs.writeFileSync(dbFilePath, Buffer.from(data));
  }
}

/**
 * Run a query returning an array of objects
 */
export async function query(sql, params = []) {
  const db = await getDb();
  const stmt = db.prepare(sql);
  
  if (params && params.length > 0) {
    stmt.bind(params);
  }
  
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

/**
 * Run a query returning a single object
 */
export async function get(sql, params = []) {
  const results = await query(sql, params);
  return results.length > 0 ? results[0] : null;
}

/**
 * Run a mutation (INSERT, UPDATE, DELETE) and persist
 */
export async function run(sql, params = []) {
  const db = await getDb();
  db.run(sql, params);
  
  const lastIdResult = db.exec('SELECT last_insert_rowid() AS id, changes() AS changes');
  let lastInsertRowid = 0;
  let changes = 0;
  
  if (lastIdResult.length > 0 && lastIdResult[0].values.length > 0) {
    lastInsertRowid = lastIdResult[0].values[0][0];
    changes = lastIdResult[0].values[0][1];
  }
  
  saveDb();
  return { lastInsertRowid, changes };
}

/**
 * Execute raw multi-statement SQL
 */
export async function exec(sql) {
  const db = await getDb();
  db.exec(sql);
  saveDb();
}

export default {
  getDb,
  saveDb,
  query,
  get,
  run,
  exec,
};
