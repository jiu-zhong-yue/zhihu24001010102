-- 学号：24001010102
-- 姓名：周泆杞
-- 数据库：SQLite
-- 说明：按执行顺序重建表并写入测试数据

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

DROP TABLE IF EXISTS zhou_answers;
DROP TABLE IF EXISTS zhou_questions;
DROP TABLE IF EXISTS zhou_topics;
DROP TABLE IF EXISTS zhou_users;

CREATE TABLE zhou_users (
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

CREATE TABLE zhou_topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      cover TEXT DEFAULT 'images/topic-default.svg',
      summary TEXT DEFAULT '',
      follow_count INTEGER DEFAULT 0,
      question_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

CREATE TABLE zhou_questions (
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

CREATE TABLE zhou_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      author_id INTEGER,
      content TEXT NOT NULL,
      like_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY(question_id) REFERENCES zhou_questions(id) ON DELETE CASCADE,
      FOREIGN KEY(author_id) REFERENCES zhou_users(id)
    );

-- 测试数据：zhou_users（4 条）
INSERT INTO zhou_users (id, username, password, nickname, email, avatar, bio, role, created_at) VALUES (1, 'admin', '$2b$10$n.J42VrFCLIUjHyBiqC2WOEZ5rj2o1Cxl1TYjuttOqDEgWVVIaVNW', '知乎管理员', 'admin@zhihu.local', 'images/avatar-1.svg', '站点管理员', 'admin', '2026-12-03 13:57:45');
INSERT INTO zhou_users (id, username, password, nickname, email, avatar, bio, role, created_at) VALUES (2, 'zhouyiqi', '$2b$10$PH3dPvgy/yyxVSuyS.DBt.kVZw12KgbQVqfInvThS9K8Aki065v7m', '周泆杞', 'zhouyiqi@edu.cn', 'images/avatar-2.svg', '高级网页设计I · 知乎选题', 'user', '2026-12-03 13:57:45');
INSERT INTO zhou_users (id, username, password, nickname, email, avatar, bio, role, created_at) VALUES (3, 'xiaozhi', '$2b$10$PH3dPvgy/yyxVSuyS.DBt.kVZw12KgbQVqfInvThS9K8Aki065v7m', '小知同学', 'xiaozhi@zhihu.local', 'images/avatar-3.svg', '热爱提问与分享', 'user', '2026-12-03 13:57:45');
INSERT INTO zhou_users (id, username, password, nickname, email, avatar, bio, role, created_at) VALUES (4, 'coder77', '$2b$10$PH3dPvgy/yyxVSuyS.DBt.kVZw12KgbQVqfInvThS9K8Aki065v7m', '前端练习生', 'coder77@zhihu.local', 'images/avatar-1.svg', 'HTML / CSS / JS', 'user', '2026-12-03 13:57:45');

-- 测试数据：zhou_topics（5 条）
INSERT INTO zhou_topics (id, name, cover, summary, follow_count, question_count, created_at) VALUES (1, '互联网', 'images/topic-1.svg', '科技与互联网行业动态', 12800, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_topics (id, name, cover, summary, follow_count, question_count, created_at) VALUES (2, '编程', 'images/topic-2.svg', '编程语言、工程实践与职业成长', 9600, 3, '2026-12-03 13:57:45');
INSERT INTO zhou_topics (id, name, cover, summary, follow_count, question_count, created_at) VALUES (3, '设计', 'images/topic-3.svg', '视觉设计、交互与体验', 7200, 2, '2026-12-03 13:57:45');
INSERT INTO zhou_topics (id, name, cover, summary, follow_count, question_count, created_at) VALUES (4, '生活', 'images/topic-1.svg', '日常见闻与生活方式', 15300, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_topics (id, name, cover, summary, follow_count, question_count, created_at) VALUES (5, '教育', 'images/topic-2.svg', '学习方法与高等教育', 5400, 1, '2026-12-03 13:57:45');

-- 测试数据：zhou_questions（8 条）
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (1, '如何系统学习前端开发，才能做出接近真实产品的页面？', '最近在做课程三级项目，想模仿知乎做一个完整站点。除了 HTML / CSS / JS 基础，还需要掌握哪些工程习惯？比如目录规范、接口设计、登录鉴权，怎样安排学习路径更合理？希望有经验的同学分享可落地的方法。', 2, 2, 'images/cover-1.svg', 3264, 2, 188, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (2, '知乎首页信息流为什么让人停不下来？交互设计有哪些值得抄作业的点？', '观察知乎推荐页：卡片密度、标题层级、赞同数展示、话题标签位置都很克制。想请教：从信息架构和视觉节奏角度看，首页推荐区如何兼顾可读性与点击欲望？有没有可复用的布局原则？', 3, 3, 'images/cover-2.svg', 5120, 1, 256, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (3, '大学生做网站项目，后端选 Node + SQLite 还是直接用 BAAS？', '课程允许路径 A/B/C。路径 A 有真实数据库加分，但搭建成本更高；BAAS 省事但可控性弱。结合答辩和评分标准，你们会怎么选？有没有轻量可维护的 Node 方案推荐？', 2, 4, 'images/cover-3.svg', 2890, 1, 142, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (4, '人工智能会如何改变问答社区的内容生产？', '大模型已经能写摘要、润色回答、辅助检索。问答社区引入 AI 后，怎样避免同质化内容，又真正提升创作者效率？欢迎从产品、算法和社区氛围三个角度讨论。', 1, 2, 'images/cover-1.svg', 8740, 1, 430, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (5, '怎样安排每天两小时的深度学习，才不容易半途而废？', '想在课余时间提升专业能力，但经常被短视频打断。有没有一套可坚持的时间管理与复盘方法？最好能结合具体工具（番茄钟、笔记法）说明。', 5, 3, 'images/cover-2.svg', 1980, 0, 96, 0, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (6, '为什么很多站点禁止 CDN，却要求图标与字体本地化？', '课程规范明确禁止 CDN 与框架。从教学和工程角度看，这样做是为了考察什么能力？本地化静态资源在上线发布时有哪些注意事项？', 2, 4, 'images/cover-3.svg', 1560, 0, 77, 0, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (7, '生活里有哪些“低成本高回报”的习惯值得坚持？', '不谈鸡汤，只谈可执行的小习惯：睡眠、运动、阅读、记账等。欢迎分享你坚持超过三个月、确实改善生活质量的做法。', 4, 3, 'images/cover-1.svg', 6410, 1, 312, 1, '2026-12-03 13:57:45');
INSERT INTO zhou_questions (id, title, content, topic_id, author_id, cover, view_count, answer_count, like_count, is_hot, created_at) VALUES (8, '设计一个问答详情页，信息优先级应该如何排序？', '问题标题、关注按钮、回答列表、作者信息、相关推荐……元素很多。如果是 PC 端详情页，你会如何排布，才能让用户尽快读到高质量回答？', 3, 2, 'images/cover-2.svg', 2330, 0, 121, 0, '2026-12-03 13:57:45');

-- 测试数据：zhou_answers（6 条）
INSERT INTO zhou_answers (id, question_id, author_id, content, like_count, created_at) VALUES (1, 1, 4, '建议按“页面结构 → 公共样式 → 接口联调 → 登录态 → 后台 CRUD”推进。每一阶段都用 Git 小步提交，答辩时能清楚讲出取舍。本地化资源、统一响应格式、token 鉴权是老师最爱追问的三点。', 66, '2026-12-03 13:57:45');
INSERT INTO zhou_answers (id, question_id, author_id, content, like_count, created_at) VALUES (2, 1, 3, '先把 8 个前台页骨架搭齐，再补动效和后台。这样不容易在细节里卡住，也方便对照评分表自查。', 41, '2026-12-03 13:57:45');
INSERT INTO zhou_answers (id, question_id, author_id, content, like_count, created_at) VALUES (3, 2, 2, '首页成功的关键是：强标题、弱装饰、明确互动入口。卡片悬停反馈和话题标签能提供方向感，但不要抢标题注意力。', 98, '2026-12-03 13:57:45');
INSERT INTO zhou_answers (id, question_id, author_id, content, like_count, created_at) VALUES (4, 3, 2, '课程评分更看好路径 A。Node + SQLite 足够轻量，导出 SQL 也方便写数据库文档。只要接口风格统一，答辩完全站得住。', 55, '2026-12-03 13:57:45');
INSERT INTO zhou_answers (id, question_id, author_id, content, like_count, created_at) VALUES (5, 4, 4, 'AI 更适合做“辅助创作”：摘要、润色、检索建议。社区仍需人工投票与话题治理，否则会变成同质化文本场。', 120, '2026-12-03 13:57:45');
INSERT INTO zhou_answers (id, question_id, author_id, content, like_count, created_at) VALUES (6, 7, 2, '我个人坚持：固定睡眠、每周三次力量训练、每天阅读 20 页。低成本，但对情绪稳定很有帮助。', 88, '2026-12-03 13:57:45');

COMMIT;
PRAGMA foreign_keys = ON;
