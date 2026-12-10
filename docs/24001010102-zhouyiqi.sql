-- 学号：24001010102
-- 姓名：周泆杞
-- 说明：可由 backend/db.js 重建；本文件记录结构摘要

CREATE TABLE IF NOT EXISTS zhou_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  nickname TEXT NOT NULL,
  email TEXT,
  avatar TEXT DEFAULT 'images/avatar-default.svg',
  bio TEXT DEFAULT '',
  role TEXT DEFAULT 'user',
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS zhou_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  cover TEXT DEFAULT 'images/topic-default.svg',
  summary TEXT DEFAULT '',
  follow_count INTEGER DEFAULT 0,
  question_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS zhou_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  topic_id INTEGER,
  author_id INTEGER,
  cover TEXT DEFAULT 'images/cover-1.svg',
  view_count INTEGER DEFAULT 0,
  answer_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  is_hot INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(topic_id) REFERENCES zhou_topics(id),
  FOREIGN KEY(author_id) REFERENCES zhou_users(id)
);

CREATE TABLE IF NOT EXISTS zhou_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL,
  author_id INTEGER,
  content TEXT NOT NULL,
  like_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(question_id) REFERENCES zhou_questions(id) ON DELETE CASCADE,
  FOREIGN KEY(author_id) REFERENCES zhou_users(id)
);

-- 测试账号（密码入库为 bcrypt，明文仅用于说明）
-- admin / admin123
-- zhouyiqi / 123456
