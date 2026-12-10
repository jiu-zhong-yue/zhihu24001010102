/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRequireAdmin, zhouToast, zhouRenderPager } = ZhouApp;
  if (!zhouRequireAdmin()) return;

  let zhouPage = 1;
  const zhouSize = 8;
  let zhouKw = '';
  let zhouTopics = [];

  document.getElementById('zhouAdminRoot').innerHTML = `
    ${ZhouAdmin.zhouAdminNav('questions')}
    <main class="zhou-admin-main">
      <h1 style="margin-bottom:14px;">问题管理</h1>
      <div class="zhou-admin-toolbar">
        <input id="zhouKw" placeholder="搜索标题/内容" style="height:34px;border:1px solid #ebebeb;border-radius:6px;padding:0 10px;min-width:220px;">
        <button class="zhou-btn zhou-btn-ghost" id="zhouSearchBtn" type="button">搜索</button>
        <button class="zhou-btn zhou-btn-primary" id="zhouAddBtn" type="button">新增问题</button>
      </div>
      <table class="zhou-admin-table">
        <thead><tr><th>ID</th><th>标题</th><th>话题</th><th>热门</th><th>赞同</th><th>操作</th></tr></thead>
        <tbody id="zhouTbody"></tbody>
      </table>
      <div class="zhou-pager" id="zhouPager"></div>
    </main>
  `;

  const topicRes = await zhouRequest('/api/topics/list');
  zhouTopics = topicRes.data.list || [];

  function zhouFormHtml(item) {
    const current = item || { title: '', content: '', topic_id: 1, is_hot: 0, like_count: 0, cover: 'images/cover-1.svg' };
    return `
      <h3 style="margin-bottom:12px;">${item ? '编辑问题' : '新增问题'}</h3>
      <div class="zhou-form-item"><label>标题</label><input id="f_title" value="${zhouEscape(current.title)}"></div>
      <div class="zhou-form-item"><label>内容</label><textarea id="f_content" rows="5">${zhouEscape(current.content)}</textarea></div>
      <div class="zhou-form-item"><label>话题</label>
        <select id="f_topic">${zhouTopics.map((t) => `<option value="${t.id}" ${Number(current.topic_id) === t.id ? 'selected' : ''}>${zhouEscape(t.name)}</option>`).join('')}</select>
      </div>
      <div class="zhou-form-item"><label>封面</label><input id="f_cover" value="${zhouEscape(current.cover || 'images/cover-1.svg')}"></div>
      <div class="zhou-form-item"><label>赞同数</label><input id="f_like" type="number" value="${current.like_count || 0}"></div>
      <div class="zhou-form-item"><label><input id="f_hot" type="checkbox" ${current.is_hot ? 'checked' : ''}> 设为热门</label></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="zhou-btn zhou-btn-ghost" type="button" id="f_cancel">取消</button>
        <button class="zhou-btn zhou-btn-primary" type="button" id="f_save">保存</button>
      </div>
    `;
  }

  async function zhouLoad() {
    const res = await zhouRequest(`/api/admin/questions?page=${zhouPage}&size=${zhouSize}&kw=${encodeURIComponent(zhouKw)}`);
    document.getElementById('zhouTbody').innerHTML = (res.data.list || []).map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${zhouEscape(item.title)}</td>
        <td>${zhouEscape(item.topic_name || '')}</td>
        <td>${item.is_hot ? '是' : '否'}</td>
        <td>${item.like_count}</td>
        <td>
          <button class="zhou-btn zhou-btn-ghost" data-edit="${item.id}" type="button">编辑</button>
          <button class="zhou-btn zhou-btn-ghost" data-del="${item.id}" type="button">删除</button>
        </td>
      </tr>
    `).join('');
    zhouRenderPager(document.getElementById('zhouPager'), zhouPage, res.data.total, zhouSize, (p) => {
      zhouPage = p;
      zhouLoad();
    });

    document.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.edit);
        const detail = await zhouRequest('/api/questions/detail?id=' + id);
        const mask = ZhouAdmin.zhouOpenModal(zhouFormHtml(detail.data));
        mask.querySelector('#f_cancel').onclick = ZhouAdmin.zhouCloseModal;
        mask.querySelector('#f_save').onclick = async () => {
          const body = {
            title: mask.querySelector('#f_title').value.trim(),
            content: mask.querySelector('#f_content').value.trim(),
            topic_id: Number(mask.querySelector('#f_topic').value),
            cover: mask.querySelector('#f_cover').value.trim(),
            like_count: Number(mask.querySelector('#f_like').value),
            is_hot: mask.querySelector('#f_hot').checked ? 1 : 0
          };
          const saveRes = await zhouRequest('/api/admin/questions/' + id, { method: 'PUT', body: JSON.stringify(body) });
          zhouToast(saveRes.message || '已保存');
          ZhouAdmin.zhouCloseModal();
          zhouLoad();
        };
      });
    });

    document.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('确认删除该问题？')) return;
        const delRes = await zhouRequest('/api/admin/questions/' + btn.dataset.del, { method: 'DELETE' });
        zhouToast(delRes.message || '已删除');
        zhouLoad();
      });
    });
  }

  document.getElementById('zhouSearchBtn').onclick = () => {
    zhouKw = document.getElementById('zhouKw').value.trim();
    zhouPage = 1;
    zhouLoad();
  };
  document.getElementById('zhouAddBtn').onclick = () => {
    const mask = ZhouAdmin.zhouOpenModal(zhouFormHtml(null));
    mask.querySelector('#f_cancel').onclick = ZhouAdmin.zhouCloseModal;
    mask.querySelector('#f_save').onclick = async () => {
      const body = {
        title: mask.querySelector('#f_title').value.trim(),
        content: mask.querySelector('#f_content').value.trim(),
        topic_id: Number(mask.querySelector('#f_topic').value),
        cover: mask.querySelector('#f_cover').value.trim(),
        like_count: Number(mask.querySelector('#f_like').value),
        is_hot: mask.querySelector('#f_hot').checked ? 1 : 0
      };
      const saveRes = await zhouRequest('/api/admin/questions', { method: 'POST', body: JSON.stringify(body) });
      zhouToast(saveRes.message || '已新增');
      ZhouAdmin.zhouCloseModal();
      zhouLoad();
    };
  };

  await zhouLoad();
})();
