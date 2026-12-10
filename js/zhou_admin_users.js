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
    ${ZhouAdmin.zhouAdminNav('users')}
    <main class="zhou-admin-main">
      <h1 style="margin-bottom:14px;">用户管理</h1>
      <div class="zhou-admin-toolbar">
        <input id="zhouKw" placeholder="搜索用户名/昵称/邮箱" style="height:34px;border:1px solid #ebebeb;border-radius:6px;padding:0 10px;min-width:220px;">
        <button class="zhou-btn zhou-btn-ghost" id="zhouSearchBtn" type="button">搜索</button>
        <button class="zhou-btn zhou-btn-primary" id="zhouAddBtn" type="button">新增用户</button>
      </div>
      <table class="zhou-admin-table">
        <thead><tr><th>ID</th><th>用户名</th><th>昵称</th><th>邮箱</th><th>角色</th><th>操作</th></tr></thead>
        <tbody id="zhouTbody"></tbody>
      </table>
      <div class="zhou-pager" id="zhouPager"></div>
    </main>
  `;

  function zhouFormHtml(item) {
    const current = item || { username: '', nickname: '', email: '', role: 'user', bio: '', password: '' };
    return `
      <h3 style="margin-bottom:12px;">${item ? '编辑用户' : '新增用户'}</h3>
      ${item ? '' : '<div class="zhou-form-item"><label>用户名</label><input id="f_username"></div>'}
      <div class="zhou-form-item"><label>昵称</label><input id="f_nickname" value="${zhouEscape(current.nickname || '')}"></div>
      <div class="zhou-form-item"><label>邮箱</label><input id="f_email" value="${zhouEscape(current.email || '')}"></div>
      <div class="zhou-form-item"><label>角色</label>
        <select id="f_role">
          <option value="user" ${current.role === 'user' ? 'selected' : ''}>user</option>
          <option value="admin" ${current.role === 'admin' ? 'selected' : ''}>admin</option>
        </select>
      </div>
      <div class="zhou-form-item"><label>简介</label><textarea id="f_bio" rows="3">${zhouEscape(current.bio || '')}</textarea></div>
      <div class="zhou-form-item"><label>${item ? '重置密码（留空不改）' : '密码'}</label><input id="f_password" type="password"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button class="zhou-btn zhou-btn-ghost" type="button" id="f_cancel">取消</button>
        <button class="zhou-btn zhou-btn-primary" type="button" id="f_save">保存</button>
      </div>
    `;
  }

  async function zhouLoad() {
    const res = await zhouRequest(`/api/admin/users?page=${zhouPage}&size=${zhouSize}&kw=${encodeURIComponent(zhouKw)}`);
    document.getElementById('zhouTbody').innerHTML = (res.data.list || []).map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${zhouEscape(item.username)}</td>
        <td>${zhouEscape(item.nickname)}</td>
        <td>${zhouEscape(item.email || '')}</td>
        <td>${zhouEscape(item.role)}</td>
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
            nickname: mask.querySelector('#f_nickname').value.trim(),
            email: mask.querySelector('#f_email').value.trim(),
            role: mask.querySelector('#f_role').value,
            bio: mask.querySelector('#f_bio').value.trim(),
            password: mask.querySelector('#f_password').value
          };
          const saveRes = await zhouRequest('/api/admin/users/' + item.id, { method: 'PUT', body: JSON.stringify(body) });
          zhouToast(saveRes.message || '已保存');
          ZhouAdmin.zhouCloseModal();
          zhouLoad();
        };
      });
    });

    document.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('确认删除该用户？')) return;
        const delRes = await zhouRequest('/api/admin/users/' + btn.dataset.del, { method: 'DELETE' });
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
        username: mask.querySelector('#f_username').value.trim(),
        nickname: mask.querySelector('#f_nickname').value.trim(),
        email: mask.querySelector('#f_email').value.trim(),
        role: mask.querySelector('#f_role').value,
        bio: mask.querySelector('#f_bio').value.trim(),
        password: mask.querySelector('#f_password').value
      };
      const saveRes = await zhouRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(body) });
      zhouToast(saveRes.message || '已新增');
      ZhouAdmin.zhouCloseModal();
      zhouLoad();
    };
  };

  await zhouLoad();
})();
