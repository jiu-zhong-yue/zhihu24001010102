/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-10
 */
const fs = require('fs');
const path = require('path');
const Module = require('module');

const root = path.join(__dirname, '..');
process.env.NODE_PATH = path.join(root, 'backend', 'node_modules') + path.delimiter + (process.env.NODE_PATH || '');
Module._initPaths();

const Database = require('better-sqlite3');
const dbPath = path.join(root, 'backend', 'zhou_zhihu.db');
const outPath = path.join(__dirname, '24001010102-周泆杞.sql');
const db = new Database(dbPath, { readonly: true });

function sqlStr(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
}

let sql = `-- 学号：24001010102
-- 姓名：周泆杞
-- 数据库：SQLite
-- 说明：按执行顺序重建表并写入测试数据

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

DROP TABLE IF EXISTS zhou_answers;
DROP TABLE IF EXISTS zhou_questions;
DROP TABLE IF EXISTS zhou_topics;
DROP TABLE IF EXISTS zhou_users;

`;

const order = ['zhou_users', 'zhou_topics', 'zhou_questions', 'zhou_answers'];
for (const name of order) {
  const row = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name = ?").get(name);
  if (row && row.sql) sql += row.sql + ';\n\n';
}

for (const name of order) {
  const cols = db.prepare(`PRAGMA table_info(${name})`).all().map((c) => c.name);
  const rows = db.prepare(`SELECT * FROM ${name}`).all();
  sql += `-- 测试数据：${name}（${rows.length} 条）\n`;
  for (const r of rows) {
    const values = cols.map((c) => sqlStr(r[c])).join(', ');
    sql += `INSERT INTO ${name} (${cols.join(', ')}) VALUES (${values});\n`;
  }
  sql += '\n';
}

sql += `COMMIT;
PRAGMA foreign_keys = ON;
`;

fs.writeFileSync(outPath, sql, 'utf8');
console.log('wrote', outPath, 'bytes', Buffer.byteLength(sql));
db.close();
