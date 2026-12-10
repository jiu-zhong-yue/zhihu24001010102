/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 * 说明：公共请求、登录态、页头页脚与通用交互
 */
(function () {
  const zhouApiBase = '';

  function zhouGetToken() {
    return localStorage.getItem('zhou_token') || '';
  }

  function zhouGetUser() {
    try {
      return JSON.parse(localStorage.getItem('zhou_user') || 'null');
    } catch (e) {
      return null;
    }
  }

  function zhouSetAuth(token, user) {
    localStorage.setItem('zhou_token', token);
    localStorage.setItem('zhou_user', JSON.stringify(user));
  }

  function zhouClearAuth() {
    localStorage.removeItem('zhou_token');
    localStorage.removeItem('zhou_user');
  }

  function zhouToast(message) {
    let zhouEl = document.querySelector('.zhou-toast');
    if (!zhouEl) {
      zhouEl = document.createElement('div');
      zhouEl.className = 'zhou-toast';
      document.body.appendChild(zhouEl);
    }
    zhouEl.textContent = message;
    zhouEl.classList.add('is-show');
    clearTimeout(zhouToast._timer);
    zhouToast._timer = setTimeout(() => zhouEl.classList.remove('is-show'), 2200);
  }

  async function zhouRequest(url, options = {}) {
    const zhouHeaders = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    const zhouToken = zhouGetToken();
    if (zhouToken) {
      zhouHeaders.Authorization = `Bearer ${zhouToken}`;
    }
    const zhouResp = await fetch(zhouApiBase + url, Object.assign({}, options, { headers: zhouHeaders }));
    let zhouData = null;
    try {
      zhouData = await zhouResp.json();
    } catch (e) {
      throw new Error('接口响应不是 JSON');
    }
    if (zhouResp.status === 401 || zhouData.code === 401) {
      zhouClearAuth();
      if (!location.pathname.includes('login.html')) {
        zhouToast('请先登录');
        setTimeout(() => {
          location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
        }, 400);
      }
      throw new Error(zhouData.message || '未登录');
    }
    return zhouData;
  }

  function zhouEscape(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function zhouSaveHistory(keyword) {
    if (!keyword) return;
    const zhouKey = 'zhou_search_history';
    let zhouList = [];
    try {
      zhouList = JSON.parse(localStorage.getItem(zhouKey) || '[]');
    } catch (e) {
      zhouList = [];
    }
    zhouList = [keyword].concat(zhouList.filter((x) => x !== keyword)).slice(0, 8);
    localStorage.setItem(zhouKey, JSON.stringify(zhouList));
  }

  function zhouGetHistory() {
    try {
      return JSON.parse(localStorage.getItem('zhou_search_history') || '[]');
    } catch (e) {
      return [];
    }
  }

  function zhouRenderHeader(active) {
    const zhouUser = zhouGetUser();
    const zhouMount = document.getElementById('zhouHeader');
    if (!zhouMount) return;

    const zhouAuthHtml = zhouUser
      ? `<a class="zhou-btn zhou-btn-ghost" href="/profile.html"><span class="zhou-icon-user"></span>${zhouEscape(zhouUser.nickname || zhouUser.username)}</a>
         ${zhouUser.role === 'admin' ? '<a class="zhou-btn zhou-btn-ghost" href="/admin/index.html">后台</a>' : ''}
         <button class="zhou-btn zhou-btn-ghost" id="zhouLogoutBtn" type="button">退出</button>`
      : `<a class="zhou-btn zhou-btn-ghost" href="/login.html">登录</a>
         <a class="zhou-btn zhou-btn-primary" href="/register.html">注册</a>`;

    zhouMount.innerHTML = `
      <header class="zhou-header" id="zhouStickyHeader">
        <div class="zhou-container zhou-header-inner">
          <a class="zhou-logo" href="/index.html">
            <img src="/images/logo-mark.svg" alt="logo">
            <span>知乎</span>
          </a>
          <nav class="zhou-nav">
            <a href="/index.html" class="${active === 'home' ? 'is-active' : ''}"><span class="zhou-icon-home"></span> 首页</a>
            <a href="/list.html" class="${active === 'list' ? 'is-active' : ''}"><span class="zhou-icon-topic"></span> 话题</a>
            <a href="/ask.html" class="${active === 'ask' ? 'is-active' : ''}"><span class="zhou-icon-edit"></span> 提问</a>
            <a href="/ai.html" class="${active === 'ai' ? 'is-active' : ''}"><span class="zhou-icon-ai"></span> AI助手</a>
            <a href="/about.html" class="${active === 'about' ? 'is-active' : ''}">关于</a>
          </nav>
          <form class="zhou-search" id="zhouHeaderSearchForm">
            <span class="zhou-icon-search"></span>
            <input id="zhouHeaderSearchInput" type="search" placeholder="搜索你感兴趣的内容..." autocomplete="off">
          </form>
          <div class="zhou-header-actions">
            ${zhouAuthHtml}
          </div>
        </div>
      </header>
    `;

    const zhouForm = document.getElementById('zhouHeaderSearchForm');
    zhouForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const zhouKw = document.getElementById('zhouHeaderSearchInput').value.trim();
      if (!zhouKw) return;
      zhouSaveHistory(zhouKw);
      location.href = '/search.html?kw=' + encodeURIComponent(zhouKw);
    });

    const zhouLogout = document.getElementById('zhouLogoutBtn');
    if (zhouLogout) {
      zhouLogout.addEventListener('click', () => {
        zhouClearAuth();
        zhouToast('已退出登录');
        setTimeout(() => location.href = '/index.html', 400);
      });
    }

    const zhouHeader = document.getElementById('zhouStickyHeader');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 8) zhouHeader.classList.add('is-scrolled');
      else zhouHeader.classList.remove('is-scrolled');
    });
  }

  function zhouRenderFooter() {
    const zhouMount = document.getElementById('zhouFooter');
    if (!zhouMount) return;
    zhouMount.innerHTML = `
      <footer class="zhou-footer">
        <div class="zhou-container zhou-footer-inner">
          <div>知乎模仿站 · 高级网页设计I 三级项目 · 周泆杞 24001010102</div>
          <div>技术栈：HTML5 / CSS3 / 原生 JavaScript / Express / SQLite / DeepSeek</div>
        </div>
      </footer>
    `;
  }

  function zhouInitBackTop() {
    let zhouBtn = document.getElementById('zhouBackTop');
    if (!zhouBtn) {
      zhouBtn = document.createElement('button');
      zhouBtn.id = 'zhouBackTop';
      zhouBtn.className = 'zhou-backtop';
      zhouBtn.type = 'button';
      zhouBtn.innerHTML = '<span class="zhou-icon-top"></span>';
      document.body.appendChild(zhouBtn);
    }
    window.addEventListener('scroll', () => {
      if (window.scrollY > 320) zhouBtn.classList.add('is-show');
      else zhouBtn.classList.remove('is-show');
    });
    zhouBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  function zhouRequireLogin() {
    if (!zhouGetToken()) {
      location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
      return false;
    }
    return true;
  }

  function zhouRequireAdmin() {
    const zhouUser = zhouGetUser();
    if (!zhouGetToken() || !zhouUser || zhouUser.role !== 'admin') {
      location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname);
      return false;
    }
    return true;
  }

  function zhouQuery(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function zhouRenderPager(mount, page, total, size, onChange) {
    const zhouPages = Math.max(1, Math.ceil(total / size));
    let zhouHtml = '';
    for (let i = 1; i <= zhouPages; i += 1) {
      zhouHtml += `<button type="button" data-page="${i}" class="${i === page ? 'is-active' : ''}">${i}</button>`;
    }
    mount.innerHTML = zhouHtml || '<button class="is-active" type="button">1</button>';
    mount.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => onChange(Number(btn.dataset.page)));
    });
  }

  window.ZhouApp = {
    zhouRequest,
    zhouGetToken,
    zhouGetUser,
    zhouSetAuth,
    zhouClearAuth,
    zhouToast,
    zhouEscape,
    zhouSaveHistory,
    zhouGetHistory,
    zhouRenderHeader,
    zhouRenderFooter,
    zhouInitBackTop,
    zhouRequireLogin,
    zhouRequireAdmin,
    zhouQuery,
    zhouRenderPager
  };
})();
