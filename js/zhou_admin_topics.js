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

  document.getElementById('zhouAdminRoot').innerHTML = `
    ${ZhouAdmin.zhouAdminNav('topics')}
    <main class="zhou-admin-main">
      <h1 style="margin-bottom:14px;">话题管理</h1>
      <div class="zhou-admin-toolbar">
        <input id="zhouKw" placeholder="搜索话题" style="height:34px;border:1px solid #ebebeb;border-radius:6px;padding:0 10px;min-width:220px;">
        <button class="zhou-btn zhou-btn-ghost" id="zhouSearchBtn" type="button">搜索</button>
        <button class="zhou-btn zhou-btn-primary" id="zhouAddBtn" type="button">新增话题</button>
      </div>
      <table class="zhou-admin-table">
        <thead><tr><th>ID</th><th>名称</th><th>简介</th><th>关注</th><th>问题数</th><th>操作</th></tr></thead>
        <tbody id="zhouTbody"></tbody>
      </table>
      <div class="zhou-pager" id="zhouPager"></div>
    </main>
  `;

  function zhouFormHtml(item) {
    const current = item || { name: '', summary: '', cover: 'images/topic-default.svg', follow_count: 0 };
    return `
      <h3 style="margin-bottom:12px;">${item ? '编辑话题' : '新增话题'}</h3>
      <div class="zhou-form-item"><label>名称</label><input id="f_name" value="${zhouEscape(current.name)}"></div>
      <div class="zhou-form-item"><label>简介</label><textarea id="f_summary" rows="4">${zhouEscape(current.summary || '')}</textarea></div>
      <div class="zhou-form-item"><label>封面</label><input id="f_cover" value="${zhouEscape(current.cover || '')}"></div>
      <div class="zhou-form-item"><label>关注数</label><input id="f_follow" type="number" value="${current.follow_count || 0}"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="zhou-btn zhou-btn-ghost" type="button" id="f_cancel">取消</button>
        <button class="zhou-btn zhou-btn-primary" type="button" id="f_save">保存</button>
      </div>
    `;
  }

  async function zhouLoad() {
    const res = await zhouRequest(`/api/admin/topics?page=${zhouPage}&size=${zhouSize}&kw=${encodeURIComponent(zhouKw)}`);
    document.getElementById('zhouTbody').innerHTML = (res.data.list || []).map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${zhouEscape(item.name)}</td>
        <td>${zhouEscape(item.summary || '')}</td>
        <td>${item.follow_count}</td>
        <td>${item.question_count}</td>
        <td>
          <button class="zhou-btn zhou-btn-ghost" data-edit='${JSON.stringify(item)}' type="button">编辑</button>
          <button class="zhou-btn zhou-btn-ghost" data-del="${item.id}" type="button">删除</button>
        </td>
      </tr>
    `).join('');

    zhouRenderPager(document.getElementById('zhouPager'), zhouPage, res.data.total, zhouSize, (p) => {
      zhouPage = p;
      zhouLoad();
    });

    document.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = JSON.parse(btn.getAttribute('data-edit'));
        const mask = ZhouAdmin.zhouOpenModal(zhouFormHtml(item));
        mask.querySelector('#f_cancel').onclick = ZhouAdmin.zhouCloseModal;
        mask.querySelector('#f_save').onclick = async () => {
          const body = {
            name: mask.querySelector('#f_name').value.trim(),
            summary: mask.querySelector('#f_summary').value.trim(),
            cover: mask.querySelector('#f_cover').value.trim(),
            follow_count: Number(mask.querySelector('#f_follow').value)
          };
          const saveRes = await zhouRequest('/api/admin/topics/' + item.id, { method: 'PUT', body: JSON.stringify(body) });
          zhouToast(saveRes.message || '已保存');
          ZhouAdmin.zhouCloseModal();
          zhouLoad();
        };
      });
    });

    document.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('确认删除该话题？')) return;
        const delRes = await zhouRequest('/api/admin/topics/' + btn.dataset.del, { method: 'DELETE' });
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
        name: mask.querySelector('#f_name').value.trim(),
        summary: mask.querySelector('#f_summary').value.trim(),
        cover: mask.querySelector('#f_cover').value.trim(),
        follow_count: Number(mask.querySelector('#f_follow').value)
      };
      const saveRes = await zhouRequest('/api/admin/topics', { method: 'POST', body: JSON.stringify(body) });
      zhouToast(saveRes.message || '已新增');
      ZhouAdmin.zhouCloseModal();
      zhouLoad();
    };
  };

  await zhouLoad();
})();
