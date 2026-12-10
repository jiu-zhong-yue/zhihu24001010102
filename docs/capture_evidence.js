/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
const fs = require('fs');
const path = require('path');
const Module = require('module');

const root = path.join(__dirname, '..');
const backendModules = path.join(root, 'backend', 'node_modules');
const oldNodePath = process.env.NODE_PATH || '';
process.env.NODE_PATH = backendModules + path.delimiter + oldNodePath;
Module._initPaths();

const Database = require('better-sqlite3');
const puppeteer = require('puppeteer-core');

const out = path.join(root, 'screenshots');
const exe = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

function tree(dir, prefix = '', depth = 0, max = 3) {
  if (depth > max) return '';
  const names = fs.readdirSync(dir).filter((n) => ![
    'node_modules', '.git', 'zhou_zhihu.db', 'zhou_zhihu.db-wal', 'zhou_zhihu.db-shm', 'package-lock.json'
  ].includes(n));
  names.sort();
  let s = '';
  names.forEach((n, i) => {
    const last = i === names.length - 1;
    const full = path.join(dir, n);
    s += `${prefix}${last ? '└─ ' : '├─ '}${n}\n`;
    if (fs.statSync(full).isDirectory()) {
      s += tree(full, `${prefix}${last ? '   ' : '│  '}`, depth + 1, max);
    }
  });
  return s;
}

function esc(t) {
  return String(t).replace(/[&<>]/g, (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[s]));
}

const treeText = '24001010102-zhouyiqi-zhihu/\n' + tree(root);
const db = new Database(path.join(root, 'backend/zhou_zhihu.db'), { readonly: true });
const users = db.prepare('SELECT id,username,nickname,email,role FROM zhou_users').all();
const topics = db.prepare('SELECT id,name,follow_count,question_count FROM zhou_topics').all();
const qs = db.prepare('SELECT id,title,topic_id,like_count,answer_count FROM zhou_questions').all();
db.close();
const prompt = fs.readFileSync(path.join(root, 'docs/24001010102-zhouyiqi-prompt.md'), 'utf8');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{font-family:Consolas,"Microsoft YaHei",monospace;background:#f6f7fb;margin:0;padding:24px;color:#222}
.card{background:#fff;border-radius:12px;padding:20px;margin-bottom:18px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
h1{font-size:20px;margin:0 0 12px}
h2{font-size:16px;margin:16px 0 10px;color:#056de8}
pre{white-space:pre-wrap;font-size:13px;line-height:1.45;margin:0}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{border:1px solid #e5e7eb;padding:8px;text-align:left}
th{background:#f0f5ff}
</style></head><body>
<div class="card" id="dir"><h1>项目目录结构</h1><pre>${esc(treeText)}</pre></div>
<div class="card" id="db"><h1>数据库表与测试数据</h1>
<h2>zhou_users</h2><table><tr><th>id</th><th>username</th><th>nickname</th><th>email</th><th>role</th></tr>
${users.map((u) => `<tr><td>${u.id}</td><td>${esc(u.username)}</td><td>${esc(u.nickname)}</td><td>${esc(u.email || '')}</td><td>${esc(u.role)}</td></tr>`).join('')}
</table>
<h2>zhou_topics</h2><table><tr><th>id</th><th>name</th><th>follow_count</th><th>question_count</th></tr>
${topics.map((t) => `<tr><td>${t.id}</td><td>${esc(t.name)}</td><td>${t.follow_count}</td><td>${t.question_count}</td></tr>`).join('')}
</table>
<h2>zhou_questions</h2><table><tr><th>id</th><th>title</th><th>topic_id</th><th>like</th><th>answers</th></tr>
${qs.map((q) => `<tr><td>${q.id}</td><td>${esc(q.title)}</td><td>${q.topic_id}</td><td>${q.like_count}</td><td>${q.answer_count}</td></tr>`).join('')}
</table></div>
<div class="card" id="prompt"><h1>提示词记录文件</h1><pre>${esc(prompt)}</pre></div>
</body></html>`;

const htmlPath = path.join(out, '_evidence.html');
fs.writeFileSync(htmlPath, html, 'utf8');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: exe,
    headless: true,
    defaultViewport: { width: 1100, height: 900 },
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle2' });
  await (await page.$('#dir')).screenshot({ path: path.join(out, 'directory.png') });
  await (await page.$('#db')).screenshot({ path: path.join(out, 'database.png') });
  await (await page.$('#prompt')).screenshot({ path: path.join(out, 'prompt.png') });
  console.log('evidence screenshots saved');
  await browser.close();
})();
