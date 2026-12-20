# -*- coding: utf-8 -*-
"""生成三级项目报告：宋体、小四，并嵌入全部截图"""
import os
import shutil
from docx import Document
from docx.shared import Pt, Cm, Inches
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH

ROOT = r"C:\Users\zhou\Desktop\24001010102-zhouyiqi-zhihu"
SHOT = os.path.join(ROOT, "screenshots")
OUT_DIR = os.path.join(ROOT, "docs")
OUT_DOCX = os.path.join(OUT_DIR, "24001010102-周泆杞.docx")
OUT_DESKTOP = r"C:\Users\zhou\Desktop\24001010102-周泆杞.docx"
PUBLISH_URL = os.environ.get(
    "ZHOU_PUBLISH_URL",
    "https://gitee.com/zhou-yuqi_muyu/zhihu24001010102",
)


def set_run_font(run, size=12, bold=False):
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.name = "宋体"
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.get_or_add_rFonts()
    rFonts.set(qn("w:ascii"), "宋体")
    rFonts.set(qn("w:hAnsi"), "宋体")
    rFonts.set(qn("w:eastAsia"), "宋体")


def add_para(doc, text, size=12, bold=False, align="left", space_after=6):
    p = doc.add_paragraph()
    if align == "center":
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif align == "right":
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.5
    return p


def set_cell_text(cell, text, bold=False):
    cell.text = ""
    p = cell.paragraphs[0]
    run = p.add_run(text)
    set_run_font(run, size=12, bold=bold)
    p.paragraph_format.space_after = Pt(0)


def add_image(doc, filename, width=5.8, caption=None):
    path = os.path.join(SHOT, filename)
    if caption:
        add_para(doc, caption, size=12)
    if os.path.exists(path):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        run.add_picture(path, width=Inches(width))
        p.paragraph_format.space_after = Pt(8)
    else:
        add_para(doc, f"【缺少截图文件：{filename}】", size=12)


def main():
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(3.17)
    section.right_margin = Cm(3.17)

    style = doc.styles["Normal"]
    style.font.name = "宋体"
    style.font.size = Pt(12)
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")

    add_para(doc, "《高级网页设计I》", size=16, bold=True, align="center")
    add_para(doc, "三级项目 项目报告", size=16, bold=True, align="center", space_after=12)
    add_para(doc, "学号：24001010102　　姓名：周泆杞", size=12, align="center", space_after=16)

    add_para(doc, "一、项目需求和实现", size=14, bold=True)
    table = doc.add_table(rows=15, cols=2)
    table.style = "Table Grid"
    rows = [
        ("项目名称", "知乎的模仿与制作"),
        ("选题来源", "☑ 给定题目　　□ 自拟题目"),
        ("所选端", "☑ PC 端　　□ 移动端"),
        ("后端路径", "☑ 全栈　　□ Baas　　□ mock"),
        ("AI 编程工具", "Cursor（Composer）"),
        ("使用大模型", "DeepSeek（deepseek-chat）"),
        ("发布地址", PUBLISH_URL),
        ("前台页面数量", "10 个"),
        ("JavaScript效果数量和名称", "6 个，包括：轮播图、Tab 选项卡、搜索过滤、滚动监听、本地存储、表单校验"),
        ("动画数量", "3 处（transition 卡片悬停、animation 轮播指示点呼吸、canvas 登录页粒子）"),
        ("前端使用接口数量", "12+ 个（含列表、详情、搜索、登录注册、话题、统计、AI 等）"),
        ("后台管理实体数量", "3 个（问题、话题、用户）"),
        ("扩展功能或技术", "图形验证码、bcrypt 密码加密、DeepSeek AI 回答助手、ECharts 双图表仪表盘"),
        ("开发起止时间", "2026年12月3日 至 2026年12月3日"),
        ("参考对象", "知乎 PC 端官网（https://www.zhihu.com）"),
    ]
    for i, (k, v) in enumerate(rows):
        set_cell_text(table.rows[i].cells[0], k, bold=True)
        set_cell_text(table.rows[i].cells[1], v)

    add_para(doc, "", space_after=8)
    add_para(doc, "二、项目实现与发布", size=14, bold=True)
    add_para(doc, "2.1　页面截图与说明（一个页面有原图）", size=12, bold=True)
    add_para(doc, "本项目走“页面相似度—还原”路径：以知乎 PC 端首页信息流与顶栏结构为主要参考，采用蓝白配色、推荐流卡片、侧边话题栏与顶栏搜索。", size=12)

    add_para(doc, "2.1.1　首页", size=12, bold=True)
    add_para(doc, "首页包含顶栏导航、搜索框、热门轮播、推荐/热榜 Tab、侧边创作者入口与热门话题。数据由 /api/home/banners 与 /api/questions/list 驱动。", size=12)
    add_image(doc, "zhihu-ref.png", width=5.8, caption="首页原图（知乎官网参考）")
    add_image(doc, "home.png", width=5.8, caption="首页实现图")

    add_para(doc, "2.1.2　栏目 / 列表页", size=12, bold=True)
    add_para(doc, "list.html 按话题筛选问题，使用 Grid 卡片布局，支持前端关键词过滤与分页。可通过 ?topic_id= 切换栏目。", size=12)
    add_image(doc, "list.png", width=5.8, caption="栏目 / 列表页实现图")

    add_para(doc, "2.1.3　内容 / 详情页", size=12, bold=True)
    add_para(doc, "detail.html 通过 URL 参数 id 调用 /api/questions/detail 加载完整问题、回答列表与相关推荐，内容明显多于列表摘要。", size=12)
    add_image(doc, "detail.png", width=5.8, caption="内容 / 详情页实现图")

    add_para(doc, "2.1.4　个人中心（我的）", size=12, bold=True)
    add_para(doc, "profile.html 展示登录用户资料，可编辑昵称/邮箱/简介；右侧显示本地搜索历史与收藏问题。", size=12)
    add_image(doc, "profile.png", width=5.8, caption="个人中心（我的）实现图")

    add_para(doc, "2.1.5　登录 / 注册页", size=12, bold=True)
    add_para(doc, "登录、注册页含正则校验；注册接入图形验证码；密码 bcrypt 加密存储；登录成功后 token 写入 localStorage。登录页使用 Canvas 粒子背景。", size=12)
    add_image(doc, "login.png", width=5.8, caption="登录页实现图")
    add_image(doc, "register.png", width=5.8, caption="注册页实现图")

    add_para(doc, "2.1.6　其他页面（含 LLM 调用）", size=12, bold=True)
    add_para(doc, "ai.html 提供 AI 回答草稿与问题摘要两种模式。前端仅提交问题文本，后端读取 .env 中的 DEEPSEEK_API_KEY 调用 DeepSeek，避免密钥暴露。另有 search.html、ask.html、about.html。", size=12)
    add_image(doc, "ai.png", width=5.8, caption="AI 助手页（LLM 调用）实现图")
    add_image(doc, "search.png", width=5.8, caption="搜索结果页实现图")
    add_image(doc, "ask.png", width=5.8, caption="提问页实现图")
    add_image(doc, "about.png", width=5.8, caption="关于页实现图")

    add_para(doc, "2.2　其他佐证截图", size=12, bold=True)
    add_para(doc, "2.2.1　项目目录结构", size=12, bold=True)
    add_para(doc, "前后端分离：前端静态页面与 css/js/images/fonts；后端位于 backend/；文档位于 docs/；规则文件 agents.md、README.md 位于根目录。", size=12)
    add_image(doc, "directory.png", width=5.6, caption="项目目录结构截图")

    add_para(doc, "2.2.2　提示词记录文件", size=12, bold=True)
    add_para(doc, "见 docs/24001010102-zhouyiqi-prompt.md，已记录不少于 10 条提示词。", size=12)
    add_image(doc, "prompt.png", width=5.6, caption="提示词记录文件截图")

    add_para(doc, "2.2.3　数据库记录 / 数据文件", size=12, bold=True)
    add_para(doc, "SQLite 库文件 backend/zhou_zhihu.db，表：zhou_users、zhou_topics、zhou_questions、zhou_answers。建表与测试数据说明见数据库文档。", size=12)
    add_image(doc, "database.png", width=5.8, caption="数据库表与测试数据截图")

    add_para(doc, "2.2.4　接口测试", size=12, bold=True)
    add_para(doc, "以下为列表、详情、搜索接口真实响应截图，响应格式统一为 code/message/data。", size=12)
    add_image(doc, "api-list.png", width=5.6, caption="接口测试：问题列表")
    add_image(doc, "api-detail.png", width=5.6, caption="接口测试：问题详情")
    add_image(doc, "api-search.png", width=5.6, caption="接口测试：问题搜索")

    add_para(doc, "2.2.5　后台管理与仪表盘", size=12, bold=True)
    add_para(doc, "后台管理问题、话题、用户三类实体，均支持搜索、分页、新增、编辑、删除；仪表盘柱状图与饼图数据来自 /api/admin/stat/overview。未登录访问自动跳转登录页。", size=12)
    add_image(doc, "admin-dashboard.png", width=5.8, caption="后台仪表盘截图")
    add_image(doc, "admin-questions.png", width=5.8, caption="问题管理截图")
    add_image(doc, "admin-topics.png", width=5.8, caption="话题管理截图")
    add_image(doc, "admin-users.png", width=5.8, caption="用户管理截图")

    add_para(doc, "2.2.6　项目发布", size=12, bold=True)
    add_para(doc, "采用 Git 发布。公开仓库地址：" + PUBLISH_URL + "。本地运行地址：http://localhost:3000。提交信息使用 feat/docs/fix 前缀。", size=12)
    add_para(doc, "演示视频由本人另行录制，命名为 24001010102-周泆杞.mp4。", size=12)

    add_para(doc, "2.2.7　AI 工具使用过程", size=12, bold=True)
    add_para(doc, "开发过程使用 Cursor 辅助生成页面骨架、接口与文档，再人工校验命名规范、鉴权与评分点；大模型功能页实际调用 DeepSeek。", size=12)
    add_image(doc, "ai.png", width=5.8, caption="AI 工具与 DeepSeek 调用过程截图")
    add_image(doc, "prompt.png", width=5.6, caption="提示词记录佐证")

    add_para(doc, "三、AI 使用说明与项目总结", size=14, bold=True)
    add_para(doc, "3.1 AI 辅助开发", size=12, bold=True)
    add_para(doc, "使用 Cursor 完成目录搭建、Express 接口、页面样式与文档初稿。每次提问均记录提示词，并对生成代码按课程规范修改：统一 zhou 前缀命名、去除 CDN、补齐文件头注释、校验未登录拦截与详情 URL 传参。", size=12)

    add_para(doc, "3.2 LLM 功能说明", size=12, bold=True)
    add_para(doc, "调用目的：为提问者生成回答草稿或问题摘要，提升内容生产效率。实现方式：前端 ai.html 提交问题到 /api/ai/assist，后端携带服务端密钥请求 DeepSeek Chat Completions。效果：可返回结构化中文回答/摘要，并在页面展示所用模型名称。", size=12)

    add_para(doc, "3.3 项目总结", size=12, bold=True)
    add_para(doc, "本项目按评分标准完成了知乎选题的 PC 端全栈实现：10 个前台页、6 个 JS 效果、3 处动画、真实 SQLite 后端、三实体后台、ECharts 仪表盘与 DeepSeek 接入。后续可继续完善评论互动、关注流与在线部署。通过本项目，掌握了前后端分离、鉴权、数据驱动渲染与工程化目录规范。", size=12)

    add_para(doc, "3.4 创新点与实用价值", size=12, bold=True)
    add_para(doc, "创新点：将问答社区与 AI 助手结合，注册验证码 + 密码加密双高阶能力，后台图表真实统计。实用价值：可作为课程作品答辩演示系统，也可扩展为校园问答社区原型。", size=12)

    add_para(doc, "", space_after=8)
    add_para(doc, "附录：本地运行与演示账号", size=12, bold=True)
    add_para(doc, "1. 进入 backend 目录执行 npm install && npm start\n2. 浏览器访问 http://localhost:3000\n3. 普通用户 zhouyiqi / 123456；管理员 admin / admin123", size=12)

    os.makedirs(OUT_DIR, exist_ok=True)
    doc.save(OUT_DOCX)
    shutil.copyfile(OUT_DOCX, OUT_DESKTOP)
    print("saved", OUT_DOCX)
    print("copied", OUT_DESKTOP)


if __name__ == "__main__":
    main()
