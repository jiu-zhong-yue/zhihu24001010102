# 知乎模仿站（高级网页设计I · 三级项目）

- 作者：周泆杞
- 学号：24001010102
- 选题：知乎（PC 端）
- 后端路径：全栈（Node.js + Express + SQLite）
- 发布地址：https://github.com/jiu-zhong-yue/zhihu24001010102 （Gitee：https://gitee.com/zhou-yuqi_muyu/zhihu24001010102）

## 项目概况

本项目模仿知乎 PC 端问答社区，完成 10 个前台页面、JSON 数据接口、登录注册与鉴权、后台三实体 CRUD、ECharts 仪表盘，以及 DeepSeek AI 回答助手。

## 技术架构

- 前端：HTML5 + CSS3 + 原生 JavaScript（ES6+），禁止 Vue / React / jQuery / Bootstrap / CDN
- 后端：Express
- 数据库：SQLite（better-sqlite3）
- 图表：本地 ECharts（`js/echarts.min.js`）
- 大模型：DeepSeek，由后端 `/api/ai/assist` 调用，密钥放在 `backend/.env`

## 本地运行步骤

1. 安装 [Node.js](https://nodejs.org/)（建议 18+）
2. 进入后端目录并安装依赖：

```bash
cd backend
npm install
```

3. 复制环境变量（把 DeepSeek 密钥填入，勿提交到 Git）：

```bash
copy .env.example .env
```

4. 启动服务：

```bash
npm start
```

5. 浏览器打开：http://localhost:3000

### 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 普通用户 | zhouyiqi | 123456 |
| 管理员 | admin | admin123 |

## 前台页面（10）

1. `index.html` 首页（轮播、Tab、推荐流）
2. `list.html` 话题列表
3. `detail.html` 问题详情（`?id=` URL 传参）
4. `login.html` 登录
5. `register.html` 注册（图形验证码）
6. `profile.html` 个人中心
7. `search.html` 搜索
8. `ask.html` 提问
9. `ai.html` AI 助手
10. `about.html` 关于

## 文档（根目录规则文件 + docs）

- 项目规则：`agents.md`
- 提示词记录：`docs/24001010102-周泆杞-prompt.md`
- 接口文档：`docs/24001010102-周泆杞-interface.md`
- 数据库文档：`docs/24001010102-周泆杞-database.md`
- 数据库导出：`docs/24001010102-周泆杞.sql`

## 提交物对照

| 提交物 | 位置 |
| --- | --- |
| 源码包 | `24001010102-周泆杞.zip`（不含 node_modules、.env） |
| 项目说明 | 根目录 `README.md`、`agents.md` |
| 演示视频 | 自行录制后命名为 `24001010102-周泆杞.mp4` |
| 项目报告 | `docs/24001010102-周泆杞.docx` 与 `.pdf` |
