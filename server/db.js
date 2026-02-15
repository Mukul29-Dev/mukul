const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'data', 'certificates.db');
const DB_DIR = path.dirname(DB_PATH);
const fs = require('fs');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  name TEXT,
  course TEXT,
  issuedDate TEXT,
  issuedAt TEXT,
  dataHash TEXT,
  filePath TEXT
);
`);

module.exports = db;
