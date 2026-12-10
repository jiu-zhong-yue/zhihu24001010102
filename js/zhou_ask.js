/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRenderHeader, zhouRenderFooter, zhouRequireLogin, zhouToast } = ZhouApp;
  if (!zhouRequireLogin()) return;
  zhouRenderHeader('ask');
  zhouRenderFooter();

  const zhouTopicRes = await zhouRequest('/api/topics/list');
  document.getElementById('zhouTopic').innerHTML = (zhouTopicRes.data.list || []).map((t) => `
    <option value="${t.id}">${zhouEscape(t.name)}</option>
  `).join('');

  document.getElementById('zhouAskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('zhouTitle').value.trim();
    const content = document.getElementById('zhouContent').value.trim();
    const topic_id = Number(document.getElementById('zhouTopic').value);
    document.getElementById('zhouTitleErr').textContent = '';
    document.getElementById('zhouContentErr').textContent = '';
    let ok = true;
    if (title.length < 6) {
      document.getElementById('zhouTitleErr').textContent = '标题至少 6 个字';
      ok = false;
    }
    if (content.length < 10) {
      document.getElementById('zhouContentErr').textContent = '描述至少 10 个字';
      ok = false;
    }
    if (!ok) return;

    const zhouRes = await zhouRequest('/api/questions/ask', {
      method: 'POST',
      body: JSON.stringify({ title, content, topic_id })
    });
    if (zhouRes.code !== 0) {
      zhouToast(zhouRes.message || '发布失败');
      return;
    }
    zhouToast('发布成功');
    setTimeout(() => { location.href = '/detail.html?id=' + zhouRes.data.id; }, 400);
  });
})();
