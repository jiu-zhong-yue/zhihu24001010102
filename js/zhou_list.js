/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRenderHeader, zhouRenderFooter, zhouInitBackTop, zhouQuery, zhouRenderPager } = ZhouApp;
  zhouRenderHeader('list');
  zhouRenderFooter();
  zhouInitBackTop();

  let zhouPage = 1;
  const zhouSize = 6;
  let zhouTopicId = Number(zhouQuery('topic_id') || 0);
  let zhouCache = [];

  async function zhouLoadTopics() {
    const zhouRes = await zhouRequest('/api/topics/list');
    const zhouList = zhouRes.data.list || [];
    const zhouMount = document.getElementById('zhouTopicFilter');
    const zhouAll = `<button class="zhou-btn ${zhouTopicId ? 'zhou-btn-ghost' : 'zhou-btn-primary'}" data-id="0" type="button">全部</button>`;
    zhouMount.innerHTML = zhouAll + zhouList.map((t) => `
      <button class="zhou-btn ${zhouTopicId === t.id ? 'zhou-btn-primary' : 'zhou-btn-ghost'}" data-id="${t.id}" type="button">${zhouEscape(t.name)}</button>
    `).join('');
    zhouMount.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        zhouTopicId = Number(btn.dataset.id);
        zhouPage = 1;
        history.replaceState(null, '', zhouTopicId ? `/list.html?topic_id=${zhouTopicId}` : '/list.html');
        zhouLoadTopics();
        zhouLoadList();
      });
    });
  }

  function zhouRenderCards(list) {
    const zhouMount = document.getElementById('zhouListGrid');
    if (!list.length) {
      zhouMount.innerHTML = '<div class="zhou-empty" style="grid-column:1/-1;">暂无问题</div>';
      return;
    }
    zhouMount.innerHTML = list.map((item) => `
      <a class="zhou-list-card" href="/detail.html?id=${item.id}">
        <img class="zhou-cover" src="/${zhouEscape(item.cover)}" alt="">
        <div class="zhou-body">
          <h3 style="font-size:16px;margin-bottom:8px;">${zhouEscape(item.title)}</h3>
          <p style="color:#666;font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${zhouEscape(item.content)}</p>
          <div class="zhou-meta">
            <span class="zhou-tag">${zhouEscape(item.topic_name || '')}</span>
            <span>${item.answer_count} 回答</span>
            <span>${item.like_count} 赞同</span>
          </div>
        </div>
      </a>
    `).join('');
  }

  async function zhouLoadList() {
    const zhouUrl = `/api/questions/list?page=${zhouPage}&size=${zhouSize}${zhouTopicId ? `&topic_id=${zhouTopicId}` : ''}`;
    const zhouRes = await zhouRequest(zhouUrl);
    zhouCache = zhouRes.data.list || [];
    zhouRenderCards(zhouCache);
    zhouRenderPager(document.getElementById('zhouListPager'), zhouPage, zhouRes.data.total, zhouSize, (p) => {
      zhouPage = p;
      zhouLoadList();
    });
  }

  document.getElementById('zhouListFilterBtn').addEventListener('click', () => {
    const zhouKw = document.getElementById('zhouListFilterInput').value.trim().toLowerCase();
    if (!zhouKw) {
      zhouRenderCards(zhouCache);
      return;
    }
    zhouRenderCards(zhouCache.filter((x) => String(x.title).toLowerCase().includes(zhouKw)));
  });

  document.getElementById('zhouListFilterInput').addEventListener('input', (e) => {
    const zhouKw = e.target.value.trim().toLowerCase();
    if (!zhouKw) zhouRenderCards(zhouCache);
  });

  await zhouLoadTopics();
  await zhouLoadList();
})();
