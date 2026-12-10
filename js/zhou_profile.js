/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRenderHeader, zhouRenderFooter, zhouInitBackTop, zhouRequireLogin, zhouGetHistory, zhouToast, zhouSetAuth, zhouGetUser } = ZhouApp;
  if (!zhouRequireLogin()) return;
  zhouRenderHeader('profile');
  zhouRenderFooter();
  zhouInitBackTop();

  const zhouRes = await zhouRequest('/api/user/profile');
  const zhouUser = zhouRes.data;
  document.getElementById('zhouProfileHead').innerHTML = `
    <img src="/${zhouEscape(zhouUser.avatar || 'images/avatar-default.svg')}" alt="">
    <div>
      <h1 style="font-size:22px;">${zhouEscape(zhouUser.nickname)}</h1>
      <p style="color:#8590a6;">@${zhouEscape(zhouUser.username)} · ${zhouEscape(zhouUser.role)}</p>
      <p style="margin-top:6px;">${zhouEscape(zhouUser.bio || '这个人很懒，还没有简介')}</p>
    </div>
  `;
  document.getElementById('zhouNickname').value = zhouUser.nickname || '';
  document.getElementById('zhouEmail').value = zhouUser.email || '';
  document.getElementById('zhouBio').value = zhouUser.bio || '';

  const zhouHistory = zhouGetHistory();
  document.getElementById('zhouHistoryList').innerHTML = zhouHistory.length
    ? zhouHistory.map((kw) => `<li><a href="/search.html?kw=${encodeURIComponent(kw)}">${zhouEscape(kw)}</a></li>`).join('')
    : '<li style="color:#8590a6;">暂无搜索记录</li>';

  let zhouFavs = [];
  try { zhouFavs = JSON.parse(localStorage.getItem('zhou_favorites') || '[]'); } catch (e) { zhouFavs = []; }
  const zhouFavMount = document.getElementById('zhouFavList');
  if (!zhouFavs.length) {
    zhouFavMount.innerHTML = '<li style="color:#8590a6;">暂无收藏</li>';
  } else {
    const zhouCards = await Promise.all(zhouFavs.slice(0, 6).map(async (id) => {
      const r = await zhouRequest('/api/questions/detail?id=' + id);
      if (r.code !== 0) return null;
      return `<li><a href="/detail.html?id=${id}">${zhouEscape(r.data.title)}</a></li>`;
    }));
    zhouFavMount.innerHTML = zhouCards.filter(Boolean).join('') || '<li style="color:#8590a6;">暂无收藏</li>';
  }

  document.getElementById('zhouProfileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nickname = document.getElementById('zhouNickname').value.trim();
    const email = document.getElementById('zhouEmail').value.trim();
    const bio = document.getElementById('zhouBio').value.trim();
    const saveRes = await zhouRequest('/api/user/profile', {
      method: 'PUT',
      body: JSON.stringify({ nickname, email, bio })
    });
    if (saveRes.code !== 0) {
      zhouToast(saveRes.message || '保存失败');
      return;
    }
    const old = zhouGetUser() || {};
    zhouSetAuth(localStorage.getItem('zhou_token'), Object.assign({}, old, saveRes.data));
    zhouToast('资料已保存');
    setTimeout(() => location.reload(), 400);
  });
})();
