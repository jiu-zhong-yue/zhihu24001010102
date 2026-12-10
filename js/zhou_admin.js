/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(function () {
  function zhouAdminNav(active) {
    return `
      <aside class="zhou-admin-side">
        <h2>知乎后台</h2>
        <a href="/admin/index.html" class="${active === 'dash' ? 'is-active' : ''}">仪表盘</a>
        <a href="/admin/questions.html" class="${active === 'questions' ? 'is-active' : ''}">问题管理</a>
        <a href="/admin/topics.html" class="${active === 'topics' ? 'is-active' : ''}">话题管理</a>
        <a href="/admin/users.html" class="${active === 'users' ? 'is-active' : ''}">用户管理</a>
        <a href="/index.html">返回前台</a>
      </aside>
    `;
  }

  function zhouOpenModal(html) {
    let mask = document.getElementById('zhouModalMask');
    if (!mask) {
      mask = document.createElement('div');
      mask.id = 'zhouModalMask';
      mask.className = 'zhou-modal-mask';
      document.body.appendChild(mask);
    }
    mask.innerHTML = `<div class="zhou-modal">${html}</div>`;
    mask.classList.add('is-open');
    mask.addEventListener('click', (e) => {
      if (e.target === mask) mask.classList.remove('is-open');
    });
    return mask;
  }

  function zhouCloseModal() {
    const mask = document.getElementById('zhouModalMask');
    if (mask) mask.classList.remove('is-open');
  }

  window.ZhouAdmin = { zhouAdminNav, zhouOpenModal, zhouCloseModal };
})();
