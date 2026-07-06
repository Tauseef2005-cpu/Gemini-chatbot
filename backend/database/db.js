/* SQLite Database Connector */
import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure storage folder exists
const storageDir = path.join(__dirname, '../../storage');
if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir, { recursive: true });
}

const dbPath = path.join(storageDir, 'assistant.db');
const db = new sqlite3.Database(dbPath);

// Helper to wrap db operations in promises
export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

// Initialize schema tables
export async function initDatabase() {
  console.log('Initializing database at:', dbPath);

  // Conversations
  await run(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      title TEXT,
      timestamp INTEGER,
      activeModel TEXT,
      currentMode TEXT,
      pinned INTEGER DEFAULT 0
    )
  `);

  // Messages
  await run(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversationId TEXT,
      role TEXT,
      content TEXT,
      timestamp INTEGER,
      model TEXT,
      bookmarked INTEGER DEFAULT 0,
      attachments TEXT,
      FOREIGN KEY(conversationId) REFERENCES conversations(id) ON DELETE CASCADE
    )
  `);

  // Settings
  await run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  // Plugins
  await run(`
    CREATE TABLE IF NOT EXISTS plugins (
      id TEXT PRIMARY KEY,
      name TEXT,
      description TEXT,
      scriptContent TEXT,
      enabled INTEGER DEFAULT 1,
      version TEXT
    )
  `);

  // Custom Prompt templates library
  await run(`
    CREATE TABLE IF NOT EXISTS prompts (
      id TEXT PRIMARY KEY,
      category TEXT,
      title TEXT,
      content TEXT
    )
  `);

  // Insert default prompts if empty
  const existingPrompts = await query('SELECT count(*) as count FROM prompts');
  if (existingPrompts[0].count === 0) {
    const defaultPrompts = [
      { id: '1', category: 'coding', title: 'Refactor JS Function', content: 'Analyze the following Javascript function for performance, modularity, and readability, and refactor it:' },
      { id: '2', category: 'explain', title: 'Explain to a 5-year-old', content: 'Explain this complex scientific concept in simple words suitable for a child:' },
      { id: '3', category: 'writing', title: 'Email Drafter', content: 'Draft a polite and professional follow-up email based on these bullet points:' }
    ];
    for (const p of defaultPrompts) {
      await run('INSERT INTO prompts (id, category, title, content) VALUES (?, ?, ?, ?)', [p.id, p.category, p.title, p.content]);
    }
  }

  console.log('SQLite database structures verified.');
}
export default db;
