/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouSetAuth, zhouToast, zhouRenderHeader, zhouRenderFooter } = ZhouApp;
  zhouRenderHeader('');
  zhouRenderFooter();
  ZhouEffects.zhouInitParticles('zhouParticleCanvas');

  let zhouCaptchaId = '';

  async function zhouLoadCaptcha() {
    const zhouRes = await zhouRequest('/api/captcha');
    zhouCaptchaId = zhouRes.data.captchaId;
    document.getElementById('zhouCaptchaBox').textContent = zhouRes.data.captchaCode;
  }

  document.getElementById('zhouCaptchaBox').addEventListener('click', zhouLoadCaptcha);
  await zhouLoadCaptcha();

  document.getElementById('zhouRegisterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('zhouUsername').value.trim();
    const nickname = document.getElementById('zhouNickname').value.trim();
    const email = document.getElementById('zhouEmail').value.trim();
    const password = document.getElementById('zhouPassword').value;
    const captchaCode = document.getElementById('zhouCaptchaInput').value.trim();

    ['zhouUserErr', 'zhouNickErr', 'zhouEmailErr', 'zhouPassErr', 'zhouCapErr'].forEach((id) => {
      document.getElementById(id).textContent = '';
    });

    let ok = true;
    if (!/^[a-zA-Z0-9_]{4,16}$/.test(username)) {
      document.getElementById('zhouUserErr').textContent = '用户名格式不正确';
      ok = false;
    }
    if (nickname.length < 2) {
      document.getElementById('zhouNickErr').textContent = '昵称至少 2 个字符';
      ok = false;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById('zhouEmailErr').textContent = '邮箱格式不正确';
      ok = false;
    }
    if (password.length < 6) {
      document.getElementById('zhouPassErr').textContent = '密码至少 6 位';
      ok = false;
    }
    if (!captchaCode) {
      document.getElementById('zhouCapErr').textContent = '请输入验证码';
      ok = false;
    }
    if (!ok) return;

    const zhouRes = await zhouRequest('/api/user/register', {
      method: 'POST',
      body: JSON.stringify({ username, nickname, email, password, captchaId: zhouCaptchaId, captchaCode })
    });
    if (zhouRes.code !== 0) {
      zhouToast(zhouRes.message || '注册失败');
      await zhouLoadCaptcha();
      return;
    }
    zhouSetAuth(zhouRes.data.token, zhouRes.data.user);
    zhouToast('注册成功');
    setTimeout(() => { location.href = '/profile.html'; }, 400);
  });
})();
