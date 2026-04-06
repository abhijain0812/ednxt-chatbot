import initSqlJs from 'sql.js';
import fs from 'node:fs/promises';
import path from 'node:path';

let dbInstance = null;
let sqlJs = null;
let initPromise = null;

const DB_DIR = path.join(process.cwd(), '.data');
const DB_PATH = path.join(DB_DIR, 'ednxt.sqlite');

async function initDb() {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // Initialize sql.js with WASM
    sqlJs = await initSqlJs();

    await fs.mkdir(DB_DIR, { recursive: true });

    let existingDb = null;
    try {
      existingDb = await fs.readFile(DB_PATH);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }

    dbInstance = existingDb ? new sqlJs.Database(existingDb) : new sqlJs.Database();

    // Create tables if they don't exist
    const createTablesSQL = `
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id TEXT,
        event_type TEXT,
        page TEXT,
        section TEXT,
        metadata TEXT,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT UNIQUE,
        phone TEXT,
        name TEXT,
        email TEXT,
        city TEXT,
        state TEXT,
        dob TEXT,
        qualification TEXT,
        qualification_details TEXT,
        academic_stream TEXT,
        programme_interest TEXT,
        specialisation TEXT,
        work_experience TEXT,
        current_role TEXT,
        journey_summary TEXT,
        intent_score INTEGER DEFAULT 0,
        source_channel TEXT DEFAULT 'web_chat',
        conversation_stage TEXT DEFAULT 'new',
        conversation_status TEXT DEFAULT 'active',
        last_interaction TEXT DEFAULT CURRENT_TIMESTAMP,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        role TEXT,
        content TEXT,
        skill TEXT,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Execute each CREATE TABLE statement
    const statements = createTablesSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      dbInstance.run(stmt);
    }

    await persistDb();

    return dbInstance;
  })();

  try {
    return await initPromise;
  } finally {
    initPromise = null;
  }
}

async function getDb() {
  return initDb();
}

async function persistDb() {
  if (!dbInstance) return;

  await fs.mkdir(DB_DIR, { recursive: true });
  const data = dbInstance.export();
  await fs.writeFile(DB_PATH, Buffer.from(data));
}

export { getDb, initDb, persistDb };
