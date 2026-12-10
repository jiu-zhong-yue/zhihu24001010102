# 数据库文档

学号：24001010102  
姓名：周泆杞  
数据库：SQLite  
文件：`backend/zhou_zhihu.db`  
初始化脚本：`backend/db.js`

## 建表 SQL（按执行顺序）

```sql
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
```

## 实体说明

1. `zhou_users`：用户（登录、个人中心、后台用户管理）
2. `zhou_topics`：话题分类（列表筛选、后台话题管理）
3. `zhou_questions`：问题内容（列表、详情、搜索、后台问题管理）
4. `zhou_answers`：回答（详情页展示，关联问题）

## 测试账号

| username | password | role |
| --- | --- | --- |
| admin | admin123 | admin |
| zhouyiqi | 123456 | user |
| xiaozhi | 123456 | user |
| coder77 | 123456 | user |

密码均使用 bcrypt 加密后入库。

## 重建方式

```bash
cd backend
node db.js
npm start
```
