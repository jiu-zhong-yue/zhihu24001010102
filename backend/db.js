/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 * 说明：SQLite 建表与测试数据初始化
 */
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');

const zhouDbPath = path.join(__dirname, 'zhou_zhihu.db');

function zhouGetDb() {
  const zhouDb = new Database(zhouDbPath);
  zhouDb.pragma('journal_mode = WAL');
  zhouDb.pragma('foreign_keys = ON');
  return zhouDb;
}

function zhouInitSchema(zhouDb) {
  zhouDb.exec(`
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
  `);
}

function zhouSeed(zhouDb) {
  const zhouUserCount = zhouDb.prepare('SELECT COUNT(*) AS c FROM zhou_users').get().c;
  if (zhouUserCount > 0) {
    return;
  }

  const zhouHash = bcrypt.hashSync('123456', 10);
  const zhouAdminHash = bcrypt.hashSync('admin123', 10);

  const zhouInsertUser = zhouDb.prepare(`
    INSERT INTO zhou_users (username, password, nickname, email, avatar, bio, role)
    VALUES (@username, @password, @nickname, @email, @avatar, @bio, @role)
  `);

  const zhouUsers = [
    { username: 'admin', password: zhouAdminHash, nickname: '知乎管理员', email: 'admin@zhihu.local', avatar: 'images/avatar-1.svg', bio: '站点管理员', role: 'admin' },
    { username: 'zhouyiqi', password: zhouHash, nickname: '周泆杞', email: 'zhouyiqi@edu.cn', avatar: 'images/avatar-2.svg', bio: '高级网页设计I · 知乎选题', role: 'user' },
    { username: 'xiaozhi', password: zhouHash, nickname: '小知同学', email: 'xiaozhi@zhihu.local', avatar: 'images/avatar-3.svg', bio: '热爱提问与分享', role: 'user' },
    { username: 'coder77', password: zhouHash, nickname: '前端练习生', email: 'coder77@zhihu.local', avatar: 'images/avatar-1.svg', bio: 'HTML / CSS / JS', role: 'user' }
  ];
  zhouUsers.forEach((u) => zhouInsertUser.run(u));

  const zhouInsertTopic = zhouDb.prepare(`
    INSERT INTO zhou_topics (name, cover, summary, follow_count, question_count)
    VALUES (@name, @cover, @summary, @follow_count, @question_count)
  `);
  const zhouTopics = [
    { name: '互联网', cover: 'images/topic-1.svg', summary: '科技与互联网行业动态', follow_count: 12800, question_count: 0 },
    { name: '编程', cover: 'images/topic-2.svg', summary: '编程语言、工程实践与职业成长', follow_count: 9600, question_count: 0 },
    { name: '设计', cover: 'images/topic-3.svg', summary: '视觉设计、交互与体验', follow_count: 7200, question_count: 0 },
    { name: '生活', cover: 'images/topic-1.svg', summary: '日常见闻与生活方式', follow_count: 15300, question_count: 0 },
    { name: '教育', cover: 'images/topic-2.svg', summary: '学习方法与高等教育', follow_count: 5400, question_count: 0 }
  ];
  zhouTopics.forEach((t) => zhouInsertTopic.run(t));

  const zhouInsertQ = zhouDb.prepare(`
    INSERT INTO zhou_questions (title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot)
    VALUES (@title, @content, @topic_id, @author_id, @cover, @view_count, @answer_count, @like_count, @is_hot)
  `);

  const zhouQuestions = [
    {
      title: '如何系统学习前端开发，才能做出接近真实产品的页面？',
      content: '最近在做课程三级项目，想模仿知乎做一个完整站点。除了 HTML / CSS / JS 基础，还需要掌握哪些工程习惯？比如目录规范、接口设计、登录鉴权，怎样安排学习路径更合理？希望有经验的同学分享可落地的方法。',
      topic_id: 2, author_id: 2, cover: 'images/cover-1.svg', view_count: 3260, answer_count: 0, like_count: 188, is_hot: 1
    },
    {
      title: '知乎首页信息流为什么让人停不下来？交互设计有哪些值得抄作业的点？',
      content: '观察知乎推荐页：卡片密度、标题层级、赞同数展示、话题标签位置都很克制。想请教：从信息架构和视觉节奏角度看，首页推荐区如何兼顾可读性与点击欲望？有没有可复用的布局原则？',
      topic_id: 3, author_id: 3, cover: 'images/cover-2.svg', view_count: 5120, answer_count: 0, like_count: 256, is_hot: 1
    },
    {
      title: '大学生做网站项目，后端选 Node + SQLite 还是直接用 BAAS？',
      content: '课程允许路径 A/B/C。路径 A 有真实数据库加分，但搭建成本更高；BAAS 省事但可控性弱。结合答辩和评分标准，你们会怎么选？有没有轻量可维护的 Node 方案推荐？',
      topic_id: 2, author_id: 4, cover: 'images/cover-3.svg', view_count: 2890, answer_count: 0, like_count: 142, is_hot: 1
    },
    {
      title: '人工智能会如何改变问答社区的内容生产？',
      content: '大模型已经能写摘要、润色回答、辅助检索。问答社区引入 AI 后，怎样避免同质化内容，又真正提升创作者效率？欢迎从产品、算法和社区氛围三个角度讨论。',
      topic_id: 1, author_id: 2, cover: 'images/cover-1.svg', view_count: 8740, answer_count: 0, like_count: 430, is_hot: 1
    },
    {
      title: '怎样安排每天两小时的深度学习，才不容易半途而废？',
      content: '想在课余时间提升专业能力，但经常被短视频打断。有没有一套可坚持的时间管理与复盘方法？最好能结合具体工具（番茄钟、笔记法）说明。',
      topic_id: 5, author_id: 3, cover: 'images/cover-2.svg', view_count: 1980, answer_count: 0, like_count: 96, is_hot: 0
    },
    {
      title: '为什么很多站点禁止 CDN，却要求图标与字体本地化？',
      content: '课程规范明确禁止 CDN 与框架。从教学和工程角度看，这样做是为了考察什么能力？本地化静态资源在上线发布时有哪些注意事项？',
      topic_id: 2, author_id: 4, cover: 'images/cover-3.svg', view_count: 1560, answer_count: 0, like_count: 77, is_hot: 0
    },
    {
      title: '生活里有哪些“低成本高回报”的习惯值得坚持？',
      content: '不谈鸡汤，只谈可执行的小习惯：睡眠、运动、阅读、记账等。欢迎分享你坚持超过三个月、确实改善生活质量的做法。',
      topic_id: 4, author_id: 3, cover: 'images/cover-1.svg', view_count: 6410, answer_count: 0, like_count: 312, is_hot: 1
    },
    {
      title: '设计一个问答详情页，信息优先级应该如何排序？',
      content: '问题标题、关注按钮、回答列表、作者信息、相关推荐……元素很多。如果是 PC 端详情页，你会如何排布，才能让用户尽快读到高质量回答？',
      topic_id: 3, author_id: 2, cover: 'images/cover-2.svg', view_count: 2330, answer_count: 0, like_count: 121, is_hot: 0
    }
  ];
  zhouQuestions.forEach((q) => zhouInsertQ.run(q));

  const zhouInsertA = zhouDb.prepare(`
    INSERT INTO zhou_answers (question_id, author_id, content, like_count)
    VALUES (@question_id, @author_id, @content, @like_count)
  `);
  const zhouAnswers = [
    { question_id: 1, author_id: 4, content: '建议按“页面结构 → 公共样式 → 接口联调 → 登录态 → 后台 CRUD”推进。每一阶段都用 Git 小步提交，答辩时能清楚讲出取舍。本地化资源、统一响应格式、token 鉴权是老师最爱追问的三点。', like_count: 66 },
    { question_id: 1, author_id: 3, content: '先把 8 个前台页骨架搭齐，再补动效和后台。这样不容易在细节里卡住，也方便对照评分表自查。', like_count: 41 },
    { question_id: 2, author_id: 2, content: '首页成功的关键是：强标题、弱装饰、明确互动入口。卡片悬停反馈和话题标签能提供方向感，但不要抢标题注意力。', like_count: 98 },
    { question_id: 3, author_id: 2, content: '课程评分更看好路径 A。Node + SQLite 足够轻量，导出 SQL 也方便写数据库文档。只要接口风格统一，答辩完全站得住。', like_count: 55 },
    { question_id: 4, author_id: 4, content: 'AI 更适合做“辅助创作”：摘要、润色、检索建议。社区仍需人工投票与话题治理，否则会变成同质化文本场。', like_count: 120 },
    { question_id: 7, author_id: 2, content: '我个人坚持：固定睡眠、每周三次力量训练、每天阅读 20 页。低成本，但对情绪稳定很有帮助。', like_count: 88 }
  ];
  zhouAnswers.forEach((a) => zhouInsertA.run(a));

  zhouDb.exec(`
    UPDATE zhou_questions
    SET answer_count = (
      SELECT COUNT(*) FROM zhou_answers WHERE zhou_answers.question_id = zhou_questions.id
    );
    UPDATE zhou_topics
    SET question_count = (
      SELECT COUNT(*) FROM zhou_questions WHERE zhou_questions.topic_id = zhou_topics.id
    );
  `);
}

function zhouEnsureDb() {
  const zhouDb = zhouGetDb();
  zhouInitSchema(zhouDb);
  zhouSeed(zhouDb);
  return zhouDb;
}

if (require.main === module) {
  if (fs.existsSync(zhouDbPath)) {
    fs.unlinkSync(zhouDbPath);
  }
  zhouEnsureDb().close();
  console.log('数据库已初始化:', zhouDbPath);
}

module.exports = { zhouGetDb, zhouEnsureDb, zhouDbPath };
