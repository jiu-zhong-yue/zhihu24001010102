# 接口文档

学号：24001010102  
姓名：周泆杞  
基础地址：`http://localhost:3000`  
统一响应：

```json
{ "code": 0, "message": "ok", "data": {} }
```

未登录管理接口返回：

```json
{ "code": 401, "message": "未登录", "data": null }
```

---

## 1. 问题列表
- 方法：GET
- 路径：`/api/questions/list`
- 参数：`page` `size` `topic_id?` `hot?`
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [{ "id": 1, "title": "...", "topic_name": "编程" }]
  }
}
```

## 2. 问题详情
- 方法：GET
- 路径：`/api/questions/detail`
- 参数：`id`
- 响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "title": "...",
    "content": "...",
    "answers": [],
    "related": []
  }
}
```

## 3. 问题搜索
- 方法：GET
- 路径：`/api/questions/search`
- 参数：`kw` `page` `size`

## 4. 用户登录
- 方法：POST
- 路径：`/api/user/login`
- 请求体：`{ "username": "zhouyiqi", "password": "123456" }`
- 响应：返回 `token` 与 `user`

## 5. 用户注册
- 方法：POST
- 路径：`/api/user/register`
- 请求体：`username password nickname email captchaId captchaCode`

## 6. 话题列表
- 方法：GET
- 路径：`/api/topics/list`

## 7. 首页轮播
- 方法：GET
- 路径：`/api/home/banners`

## 8. AI 助手
- 方法：POST
- 路径：`/api/ai/assist`
- 鉴权：需要 Bearer Token
- 请求体：`{ "question": "...", "mode": "answer|summary" }`

## 9. 后台问题管理
- GET `/api/admin/questions`
- POST `/api/admin/questions`
- PUT `/api/admin/questions/:id`
- DELETE `/api/admin/questions/:id`

## 10. 后台话题管理
- GET/POST `/api/admin/topics`
- PUT/DELETE `/api/admin/topics/:id`

## 11. 后台用户管理
- GET/POST `/api/admin/users`
- PUT/DELETE `/api/admin/users/:id`

## 12. 仪表盘统计
- 方法：GET
- 路径：`/api/admin/stat/overview`
- 说明：返回 cards / topicStat / hotStat，供 ECharts 使用
