/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 * 说明：知乎模仿站 Express 接口服务
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { zhouEnsureDb } = require('./db');

dotenv.config({ path: path.join(__dirname, '.env') });

const zhouApp = express();
const zhouDb = zhouEnsureDb();
const zhouPort = Number(process.env.PORT || 3000);
const zhouJwtSecret = process.env.JWT_SECRET || 'zhou_zhihu_secret';
const zhouRoot = path.join(__dirname, '..');

zhouApp.use(cors());
zhouApp.use(express.json({ limit: '1mb' }));
zhouApp.use(express.urlencoded({ extended: true }));
zhouApp.use(express.static(zhouRoot));

function zhouOk(data, message = 'ok') {
  return { code: 0, message, data };
}

function zhouFail(message, code = 1, data = null) {
  return { code, message, data };
}

function zhouSignToken(zhouUser) {
  return jwt.sign(
    { id: zhouUser.id, username: zhouUser.username, role: zhouUser.role },
    zhouJwtSecret,
    { expiresIn: '7d' }
  );
}

function zhouAuth(req, res, next) {
  const zhouHeader = req.headers.authorization || '';
  const zhouToken = zhouHeader.startsWith('Bearer ') ? zhouHeader.slice(7) : '';
  if (!zhouToken) {
    return res.status(401).json(zhouFail('未登录', 401));
  }
  try {
    req.zhouUser = jwt.verify(zhouToken, zhouJwtSecret);
    next();
  } catch (err) {
    return res.status(401).json(zhouFail('登录已失效', 401));
  }
}

function zhouAdminOnly(req, res, next) {
  if (!req.zhouUser || req.zhouUser.role !== 'admin') {
    return res.status(403).json(zhouFail('需要管理员权限', 403));
  }
  next();
}

function zhouPublicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    email: row.email,
    avatar: row.avatar,
    bio: row.bio,
    role: row.role,
    created_at: row.created_at
  };
}

function zhouCaptchaStore() {
  if (!global.__zhouCaptchaMap) {
    global.__zhouCaptchaMap = new Map();
  }
  return global.__zhouCaptchaMap;
}

/* ---------- 验证码（高阶功能） ---------- */
zhouApp.get('/api/captcha', (req, res) => {
  const zhouId = `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const zhouCode = String(Math.floor(1000 + Math.random() * 9000));
  zhouCaptchaStore().set(zhouId, { code: zhouCode, exp: Date.now() + 5 * 60 * 1000 });
  res.json(zhouOk({ captchaId: zhouId, captchaCode: zhouCode }));
});

/* ---------- 用户注册 / 登录 ---------- */
zhouApp.post('/api/user/register', (req, res) => {
  const { username, password, nickname, email, captchaId, captchaCode } = req.body || {};
  if (!username || !password || !nickname) {
    return res.json(zhouFail('请完整填写注册信息'));
  }
  if (!/^[a-zA-Z0-9_]{4,16}$/.test(username)) {
    return res.json(zhouFail('用户名需为 4-16 位字母数字下划线'));
  }
  if (String(password).length < 6) {
    return res.json(zhouFail('密码至少 6 位'));
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.json(zhouFail('邮箱格式不正确'));
  }

  const zhouCap = zhouCaptchaStore().get(captchaId);
  if (!zhouCap || zhouCap.exp < Date.now() || String(captchaCode) !== zhouCap.code) {
    return res.json(zhouFail('验证码错误或已过期'));
  }
  zhouCaptchaStore().delete(captchaId);

  const zhouExists = zhouDb.prepare('SELECT id FROM zhou_users WHERE username = ?').get(username);
  if (zhouExists) {
    return res.json(zhouFail('用户名已存在'));
  }

  const zhouHash = bcrypt.hashSync(password, 10);
  const zhouInfo = zhouDb.prepare(`
    INSERT INTO zhou_users (username, password, nickname, email, role)
    VALUES (?, ?, ?, ?, 'user')
  `).run(username, zhouHash, nickname, email || '');

  const zhouUser = zhouDb.prepare('SELECT * FROM zhou_users WHERE id = ?').get(zhouInfo.lastInsertRowid);
  const zhouToken = zhouSignToken(zhouUser);
  res.json(zhouOk({ token: zhouToken, user: zhouPublicUser(zhouUser) }, '注册成功'));
});

zhouApp.post('/api/user/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.json(zhouFail('请输入用户名和密码'));
  }
  const zhouUser = zhouDb.prepare('SELECT * FROM zhou_users WHERE username = ?').get(username);
  if (!zhouUser || !bcrypt.compareSync(password, zhouUser.password)) {
    return res.json(zhouFail('用户名或密码错误'));
  }
  const zhouToken = zhouSignToken(zhouUser);
  res.json(zhouOk({ token: zhouToken, user: zhouPublicUser(zhouUser) }, '登录成功'));
});

zhouApp.get('/api/user/profile', zhouAuth, (req, res) => {
  const zhouUser = zhouDb.prepare('SELECT * FROM zhou_users WHERE id = ?').get(req.zhouUser.id);
  if (!zhouUser) {
    return res.status(401).json(zhouFail('用户不存在', 401));
  }
  res.json(zhouOk(zhouPublicUser(zhouUser)));
});

zhouApp.put('/api/user/profile', zhouAuth, (req, res) => {
  const { nickname, email, bio } = req.body || {};
  zhouDb.prepare(`
    UPDATE zhou_users SET nickname = COALESCE(?, nickname), email = COALESCE(?, email), bio = COALESCE(?, bio)
    WHERE id = ?
  `).run(nickname || null, email || null, bio || null, req.zhouUser.id);
  const zhouUser = zhouDb.prepare('SELECT * FROM zhou_users WHERE id = ?').get(req.zhouUser.id);
  res.json(zhouOk(zhouPublicUser(zhouUser), '资料已更新'));
});

/* ---------- 问题列表 / 详情 / 搜索 ---------- */
zhouApp.get('/api/questions/list', (req, res) => {
  const zhouPage = Math.max(1, Number(req.query.page || 1));
  const zhouSize = Math.min(50, Math.max(1, Number(req.query.size || 10)));
  const zhouTopicId = req.query.topic_id ? Number(req.query.topic_id) : 0;
  const zhouHot = req.query.hot === '1' ? 1 : 0;
  const zhouOffset = (zhouPage - 1) * zhouSize;

  let zhouWhere = 'WHERE 1=1';
  const zhouParams = [];
  if (zhouTopicId) {
    zhouWhere += ' AND q.topic_id = ?';
    zhouParams.push(zhouTopicId);
  }
  if (zhouHot) {
    zhouWhere += ' AND q.is_hot = 1';
  }

  const zhouTotal = zhouDb.prepare(`SELECT COUNT(*) AS c FROM zhou_questions q ${zhouWhere}`).get(...zhouParams).c;
  const zhouList = zhouDb.prepare(`
    SELECT q.*, t.name AS topic_name, u.nickname AS author_name, u.avatar AS author_avatar
    FROM zhou_questions q
    LEFT JOIN zhou_topics t ON q.topic_id = t.id
    LEFT JOIN zhou_users u ON q.author_id = u.id
    ${zhouWhere}
    ORDER BY q.is_hot DESC, q.id DESC
    LIMIT ? OFFSET ?
  `).all(...zhouParams, zhouSize, zhouOffset);

  res.json(zhouOk({ total: zhouTotal, page: zhouPage, size: zhouSize, list: zhouList }));
});

zhouApp.get('/api/questions/detail', (req, res) => {
  const zhouId = Number(req.query.id || 0);
  if (!zhouId) {
    return res.json(zhouFail('缺少问题 id'));
  }
  zhouDb.prepare('UPDATE zhou_questions SET view_count = view_count + 1 WHERE id = ?').run(zhouId);
  const zhouItem = zhouDb.prepare(`
    SELECT q.*, t.name AS topic_name, u.nickname AS author_name, u.avatar AS author_avatar, u.bio AS author_bio
    FROM zhou_questions q
    LEFT JOIN zhou_topics t ON q.topic_id = t.id
    LEFT JOIN zhou_users u ON q.author_id = u.id
    WHERE q.id = ?
  `).get(zhouId);
  if (!zhouItem) {
    return res.json(zhouFail('问题不存在'));
  }
  const zhouAnswers = zhouDb.prepare(`
    SELECT a.*, u.nickname AS author_name, u.avatar AS author_avatar
    FROM zhou_answers a
    LEFT JOIN zhou_users u ON a.author_id = u.id
    WHERE a.question_id = ?
    ORDER BY a.like_count DESC, a.id DESC
  `).all(zhouId);
  const zhouRelated = zhouDb.prepare(`
    SELECT id, title, answer_count, like_count
    FROM zhou_questions
    WHERE topic_id = ? AND id != ?
    ORDER BY like_count DESC
    LIMIT 5
  `).all(zhouItem.topic_id, zhouId);

  res.json(zhouOk({ ...zhouItem, answers: zhouAnswers, related: zhouRelated }));
});

zhouApp.get('/api/questions/search', (req, res) => {
  const zhouKw = String(req.query.kw || '').trim();
  const zhouPage = Math.max(1, Number(req.query.page || 1));
  const zhouSize = Math.min(50, Math.max(1, Number(req.query.size || 10)));
  const zhouOffset = (zhouPage - 1) * zhouSize;
  if (!zhouKw) {
    return res.json(zhouOk({ total: 0, page: zhouPage, size: zhouSize, list: [], kw: zhouKw }));
  }
  const zhouLike = `%${zhouKw}%`;
  const zhouTotal = zhouDb.prepare(`
    SELECT COUNT(*) AS c FROM zhou_questions
    WHERE title LIKE ? OR content LIKE ?
  `).get(zhouLike, zhouLike).c;
  const zhouList = zhouDb.prepare(`
    SELECT q.*, t.name AS topic_name, u.nickname AS author_name, u.avatar AS author_avatar
    FROM zhou_questions q
    LEFT JOIN zhou_topics t ON q.topic_id = t.id
    LEFT JOIN zhou_users u ON q.author_id = u.id
    WHERE q.title LIKE ? OR q.content LIKE ?
    ORDER BY q.like_count DESC, q.id DESC
    LIMIT ? OFFSET ?
  `).all(zhouLike, zhouLike, zhouSize, zhouOffset);
  res.json(zhouOk({ total: zhouTotal, page: zhouPage, size: zhouSize, list: zhouList, kw: zhouKw }));
});

zhouApp.post('/api/questions/ask', zhouAuth, (req, res) => {
  const { title, content, topic_id } = req.body || {};
  if (!title || !content) {
    return res.json(zhouFail('标题和内容不能为空'));
  }
  const zhouInfo = zhouDb.prepare(`
    INSERT INTO zhou_questions (title, content, topic_id, author_id)
    VALUES (?, ?, ?, ?)
  `).run(title, content, Number(topic_id) || 1, req.zhouUser.id);
  zhouDb.prepare(`
    UPDATE zhou_topics SET question_count = (
      SELECT COUNT(*) FROM zhou_questions WHERE topic_id = zhou_topics.id
    )
  `).run();
  res.json(zhouOk({ id: zhouInfo.lastInsertRowid }, '提问成功'));
});

/* ---------- 话题 ---------- */
zhouApp.get('/api/topics/list', (req, res) => {
  const zhouList = zhouDb.prepare('SELECT * FROM zhou_topics ORDER BY follow_count DESC').all();
  res.json(zhouOk({ list: zhouList, total: zhouList.length }));
});

zhouApp.get('/api/topics/detail', (req, res) => {
  const zhouId = Number(req.query.id || 0);
  const zhouItem = zhouDb.prepare('SELECT * FROM zhou_topics WHERE id = ?').get(zhouId);
  if (!zhouItem) {
    return res.json(zhouFail('话题不存在'));
  }
  res.json(zhouOk(zhouItem));
});

/* ---------- 轮播 / 首页统计 ---------- */
zhouApp.get('/api/home/banners', (req, res) => {
  const zhouList = zhouDb.prepare(`
    SELECT id, title, cover, like_count, answer_count
    FROM zhou_questions
    WHERE is_hot = 1
    ORDER BY like_count DESC
    LIMIT 5
  `).all();
  res.json(zhouOk({ list: zhouList }));
});

/* ---------- LLM：AI 回答助手 ---------- */
zhouApp.post('/api/ai/assist', zhouAuth, async (req, res) => {
  const { question, mode } = req.body || {};
  if (!question || String(question).trim().length < 4) {
    return res.json(zhouFail('请输入更完整的问题内容'));
  }
  const zhouApiKey = process.env.DEEPSEEK_API_KEY;
  if (!zhouApiKey) {
    return res.json(zhouFail('服务端未配置大模型密钥'));
  }

  const zhouMode = mode === 'summary' ? 'summary' : 'answer';
  const zhouSystem = zhouMode === 'summary'
    ? '你是知乎风格的内容编辑，请用简洁中文给出问题摘要与三个讨论角度，控制在 180 字内。'
    : '你是知乎社区的高赞答主，请用结构化、真诚、可执行的中文回答用户问题，控制在 350 字内。';

  try {
    const zhouResp = await fetch(`${process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${zhouApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: zhouSystem },
          { role: 'user', content: String(question).slice(0, 2000) }
        ],
        max_tokens: 500,
        temperature: 0.7
      })
    });
    const zhouData = await zhouResp.json();
    if (!zhouResp.ok) {
      return res.json(zhouFail(zhouData.error?.message || '大模型调用失败'));
    }
    const zhouText = zhouData.choices?.[0]?.message?.content || '';
    res.json(zhouOk({ text: zhouText, model: zhouData.model || 'deepseek-chat', mode: zhouMode }));
  } catch (err) {
    res.json(zhouFail(`大模型请求异常：${err.message}`));
  }
});

/* ---------- 后台：问题 CRUD ---------- */
zhouApp.get('/api/admin/questions', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouPage = Math.max(1, Number(req.query.page || 1));
  const zhouSize = Math.min(50, Math.max(1, Number(req.query.size || 10)));
  const zhouKw = String(req.query.kw || '').trim();
  const zhouOffset = (zhouPage - 1) * zhouSize;
  let zhouWhere = '';
  const zhouParams = [];
  if (zhouKw) {
    zhouWhere = 'WHERE q.title LIKE ? OR q.content LIKE ?';
    zhouParams.push(`%${zhouKw}%`, `%${zhouKw}%`);
  }
  const zhouTotal = zhouDb.prepare(`SELECT COUNT(*) AS c FROM zhou_questions q ${zhouWhere}`).get(...zhouParams).c;
  const zhouList = zhouDb.prepare(`
    SELECT q.*, t.name AS topic_name, u.nickname AS author_name
    FROM zhou_questions q
    LEFT JOIN zhou_topics t ON q.topic_id = t.id
    LEFT JOIN zhou_users u ON q.author_id = u.id
    ${zhouWhere}
    ORDER BY q.id DESC
    LIMIT ? OFFSET ?
  `).all(...zhouParams, zhouSize, zhouOffset);
  res.json(zhouOk({ total: zhouTotal, page: zhouPage, size: zhouSize, list: zhouList }));
});

zhouApp.post('/api/admin/questions', zhouAuth, zhouAdminOnly, (req, res) => {
  const { title, content, topic_id, author_id, cover, is_hot, like_count } = req.body || {};
  if (!title || !content) {
    return res.json(zhouFail('标题和内容必填'));
  }
  const zhouInfo = zhouDb.prepare(`
    INSERT INTO zhou_questions (title, content, topic_id, author_id, cover, is_hot, like_count)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    title,
    content,
    Number(topic_id) || 1,
    Number(author_id) || req.zhouUser.id,
    cover || 'images/cover-1.svg',
    Number(is_hot) ? 1 : 0,
    Number(like_count) || 0
  );
  res.json(zhouOk({ id: zhouInfo.lastInsertRowid }, '新增成功'));
});

zhouApp.put('/api/admin/questions/:id', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouId = Number(req.params.id);
  const { title, content, topic_id, cover, is_hot, like_count, view_count } = req.body || {};
  const zhouOld = zhouDb.prepare('SELECT * FROM zhou_questions WHERE id = ?').get(zhouId);
  if (!zhouOld) {
    return res.json(zhouFail('记录不存在'));
  }
  zhouDb.prepare(`
    UPDATE zhou_questions
    SET title = ?, content = ?, topic_id = ?, cover = ?, is_hot = ?, like_count = ?, view_count = ?
    WHERE id = ?
  `).run(
    title ?? zhouOld.title,
    content ?? zhouOld.content,
    Number(topic_id ?? zhouOld.topic_id),
    cover ?? zhouOld.cover,
    Number(is_hot ?? zhouOld.is_hot) ? 1 : 0,
    Number(like_count ?? zhouOld.like_count),
    Number(view_count ?? zhouOld.view_count),
    zhouId
  );
  res.json(zhouOk({ id: zhouId }, '更新成功'));
});

zhouApp.delete('/api/admin/questions/:id', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouId = Number(req.params.id);
  zhouDb.prepare('DELETE FROM zhou_answers WHERE question_id = ?').run(zhouId);
  zhouDb.prepare('DELETE FROM zhou_questions WHERE id = ?').run(zhouId);
  res.json(zhouOk({ id: zhouId }, '删除成功'));
});

/* ---------- 后台：话题 CRUD ---------- */
zhouApp.get('/api/admin/topics', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouPage = Math.max(1, Number(req.query.page || 1));
  const zhouSize = Math.min(50, Math.max(1, Number(req.query.size || 10)));
  const zhouKw = String(req.query.kw || '').trim();
  const zhouOffset = (zhouPage - 1) * zhouSize;
  let zhouWhere = '';
  const zhouParams = [];
  if (zhouKw) {
    zhouWhere = 'WHERE name LIKE ? OR summary LIKE ?';
    zhouParams.push(`%${zhouKw}%`, `%${zhouKw}%`);
  }
  const zhouTotal = zhouDb.prepare(`SELECT COUNT(*) AS c FROM zhou_topics ${zhouWhere}`).get(...zhouParams).c;
  const zhouList = zhouDb.prepare(`
    SELECT * FROM zhou_topics ${zhouWhere}
    ORDER BY id DESC LIMIT ? OFFSET ?
  `).all(...zhouParams, zhouSize, zhouOffset);
  res.json(zhouOk({ total: zhouTotal, page: zhouPage, size: zhouSize, list: zhouList }));
});

zhouApp.post('/api/admin/topics', zhouAuth, zhouAdminOnly, (req, res) => {
  const { name, summary, cover, follow_count } = req.body || {};
  if (!name) {
    return res.json(zhouFail('话题名称必填'));
  }
  try {
    const zhouInfo = zhouDb.prepare(`
      INSERT INTO zhou_topics (name, summary, cover, follow_count)
      VALUES (?, ?, ?, ?)
    `).run(name, summary || '', cover || 'images/topic-default.svg', Number(follow_count) || 0);
    res.json(zhouOk({ id: zhouInfo.lastInsertRowid }, '新增成功'));
  } catch (err) {
    res.json(zhouFail('话题名称可能重复'));
  }
});

zhouApp.put('/api/admin/topics/:id', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouId = Number(req.params.id);
  const zhouOld = zhouDb.prepare('SELECT * FROM zhou_topics WHERE id = ?').get(zhouId);
  if (!zhouOld) {
    return res.json(zhouFail('记录不存在'));
  }
  const { name, summary, cover, follow_count } = req.body || {};
  try {
    zhouDb.prepare(`
      UPDATE zhou_topics SET name = ?, summary = ?, cover = ?, follow_count = ? WHERE id = ?
    `).run(
      name ?? zhouOld.name,
      summary ?? zhouOld.summary,
      cover ?? zhouOld.cover,
      Number(follow_count ?? zhouOld.follow_count),
      zhouId
    );
    res.json(zhouOk({ id: zhouId }, '更新成功'));
  } catch (err) {
    res.json(zhouFail('更新失败，名称可能重复'));
  }
});

zhouApp.delete('/api/admin/topics/:id', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouId = Number(req.params.id);
  const zhouUsed = zhouDb.prepare('SELECT COUNT(*) AS c FROM zhou_questions WHERE topic_id = ?').get(zhouId).c;
  if (zhouUsed > 0) {
    return res.json(zhouFail('该话题下仍有问题，无法删除'));
  }
  zhouDb.prepare('DELETE FROM zhou_topics WHERE id = ?').run(zhouId);
  res.json(zhouOk({ id: zhouId }, '删除成功'));
});

/* ---------- 后台：用户 CRUD ---------- */
zhouApp.get('/api/admin/users', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouPage = Math.max(1, Number(req.query.page || 1));
  const zhouSize = Math.min(50, Math.max(1, Number(req.query.size || 10)));
  const zhouKw = String(req.query.kw || '').trim();
  const zhouOffset = (zhouPage - 1) * zhouSize;
  let zhouWhere = '';
  const zhouParams = [];
  if (zhouKw) {
    zhouWhere = 'WHERE username LIKE ? OR nickname LIKE ? OR email LIKE ?';
    zhouParams.push(`%${zhouKw}%`, `%${zhouKw}%`, `%${zhouKw}%`);
  }
  const zhouTotal = zhouDb.prepare(`SELECT COUNT(*) AS c FROM zhou_users ${zhouWhere}`).get(...zhouParams).c;
  const zhouList = zhouDb.prepare(`
    SELECT id, username, nickname, email, avatar, bio, role, created_at
    FROM zhou_users ${zhouWhere}
    ORDER BY id DESC LIMIT ? OFFSET ?
  `).all(...zhouParams, zhouSize, zhouOffset);
  res.json(zhouOk({ total: zhouTotal, page: zhouPage, size: zhouSize, list: zhouList }));
});

zhouApp.post('/api/admin/users', zhouAuth, zhouAdminOnly, (req, res) => {
  const { username, password, nickname, email, role, bio } = req.body || {};
  if (!username || !password || !nickname) {
    return res.json(zhouFail('用户名、密码、昵称必填'));
  }
  try {
    const zhouHash = bcrypt.hashSync(password, 10);
    const zhouInfo = zhouDb.prepare(`
      INSERT INTO zhou_users (username, password, nickname, email, role, bio)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(username, zhouHash, nickname, email || '', role === 'admin' ? 'admin' : 'user', bio || '');
    res.json(zhouOk({ id: zhouInfo.lastInsertRowid }, '新增成功'));
  } catch (err) {
    res.json(zhouFail('用户名可能已存在'));
  }
});

zhouApp.put('/api/admin/users/:id', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouId = Number(req.params.id);
  const zhouOld = zhouDb.prepare('SELECT * FROM zhou_users WHERE id = ?').get(zhouId);
  if (!zhouOld) {
    return res.json(zhouFail('用户不存在'));
  }
  const { nickname, email, role, bio, password } = req.body || {};
  let zhouPassword = zhouOld.password;
  if (password) {
    zhouPassword = bcrypt.hashSync(password, 10);
  }
  zhouDb.prepare(`
    UPDATE zhou_users SET nickname = ?, email = ?, role = ?, bio = ?, password = ? WHERE id = ?
  `).run(
    nickname ?? zhouOld.nickname,
    email ?? zhouOld.email,
    role ?? zhouOld.role,
    bio ?? zhouOld.bio,
    zhouPassword,
    zhouId
  );
  res.json(zhouOk({ id: zhouId }, '更新成功'));
});

zhouApp.delete('/api/admin/users/:id', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouId = Number(req.params.id);
  if (zhouId === req.zhouUser.id) {
    return res.json(zhouFail('不能删除当前登录管理员'));
  }
  zhouDb.prepare('DELETE FROM zhou_users WHERE id = ?').run(zhouId);
  res.json(zhouOk({ id: zhouId }, '删除成功'));
});

/* ---------- 仪表盘统计 ---------- */
zhouApp.get('/api/admin/stat/overview', zhouAuth, zhouAdminOnly, (req, res) => {
  const zhouUserTotal = zhouDb.prepare('SELECT COUNT(*) AS c FROM zhou_users').get().c;
  const zhouQuestionTotal = zhouDb.prepare('SELECT COUNT(*) AS c FROM zhou_questions').get().c;
  const zhouTopicTotal = zhouDb.prepare('SELECT COUNT(*) AS c FROM zhou_topics').get().c;
  const zhouAnswerTotal = zhouDb.prepare('SELECT COUNT(*) AS c FROM zhou_answers').get().c;
  const zhouTopicStat = zhouDb.prepare(`
    SELECT t.name AS name, COUNT(q.id) AS value
    FROM zhou_topics t
    LEFT JOIN zhou_questions q ON q.topic_id = t.id
    GROUP BY t.id
    ORDER BY value DESC
  `).all();
  const zhouHotStat = zhouDb.prepare(`
    SELECT title AS name, view_count AS value
    FROM zhou_questions
    ORDER BY view_count DESC
    LIMIT 6
  `).all();
  res.json(zhouOk({
    cards: {
      users: zhouUserTotal,
      questions: zhouQuestionTotal,
      topics: zhouTopicTotal,
      answers: zhouAnswerTotal
    },
    topicStat: zhouTopicStat,
    hotStat: zhouHotStat
  }));
});

zhouApp.get('/api/health', (req, res) => {
  res.json(zhouOk({ time: new Date().toISOString() }));
});

zhouApp.listen(zhouPort, () => {
  console.log(`知乎模仿站服务已启动: http://localhost:${zhouPort}`);
});
