# agents.md — 知乎模仿站项目规则

作者：周泆杞  
学号：24001010102  
更新时间：2026-12-03

## 命名约定

- 类名、函数名、变量名、数据表名以本人姓拼音 `zhou` 开头，例如：`zhouRequest`、`zhou_users`、`zhou-btn`。
- CSS 文件统一为 `css/zhouyiqi.css`；图标样式为 `fonts/zhou-icons.css`。
- 页面与脚本使用英文文件名，禁止中文路径。

## 目录约定

```
project/
├── index.html / list.html / detail.html / login.html / register.html
├── profile.html / search.html / ask.html / ai.html / about.html
├── admin/                 # 后台页面
├── css/                   # 全局样式
├── js/                    # 公共与页面脚本、本地 ECharts
├── images/                # 本地图片（SVG）
├── fonts/                 # 本地图标样式
├── backend/               # Express + SQLite
├── docs/                  # 接口/数据库/提示词记录
├── agents.md
└── README.md
```

## 代码风格

- 仅使用原生 HTML5 / CSS3 / JavaScript（ES6+），禁止 Vue、React、jQuery、Bootstrap 及 CDN。
- 接口响应统一：`{ code, message, data }`。
- 登录态使用 `localStorage` 保存 `zhou_token` 与 `zhou_user`。
- 每个源码文件头部注释包含：姓名、学号、时间。
- 密钥仅存放在 `backend/.env`，不得提交到 Git。

## AI 使用约定

- 使用 Cursor / Composer 辅助开发时，提示词写入 `docs/24001010102-zhouyiqi-prompt.md`。
- LLM 功能通过后端 `/api/ai/assist` 调用 DeepSeek，禁止把 API Key 写进前端。
