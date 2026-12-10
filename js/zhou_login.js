/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(function () {
  const { zhouRequest, zhouSetAuth, zhouToast, zhouRenderHeader, zhouRenderFooter, zhouQuery } = ZhouApp;
  zhouRenderHeader('');
  zhouRenderFooter();
  ZhouEffects.zhouInitParticles('zhouParticleCanvas');

  document.getElementById('zhouLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('zhouUsername').value.trim();
    const password = document.getElementById('zhouPassword').value;
    document.getElementById('zhouUserErr').textContent = '';
    document.getElementById('zhouPassErr').textContent = '';

    let ok = true;
    if (!/^[a-zA-Z0-9_]{4,16}$/.test(username)) {
      document.getElementById('zhouUserErr').textContent = '用户名为 4-16 位字母数字下划线';
      ok = false;
    }
    if (password.length < 6) {
      document.getElementById('zhouPassErr').textContent = '密码至少 6 位';
      ok = false;
    }
    if (!ok) return;

    const zhouRes = await zhouRequest('/api/user/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    if (zhouRes.code !== 0) {
      zhouToast(zhouRes.message || '登录失败');
      return;
    }
    zhouSetAuth(zhouRes.data.token, zhouRes.data.user);
    zhouToast('登录成功');
    const zhouRedirect = zhouQuery('redirect') || '/index.html';
    setTimeout(() => { location.href = zhouRedirect; }, 400);
  });
})();
