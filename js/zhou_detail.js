/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRenderHeader, zhouRenderFooter, zhouInitBackTop, zhouQuery, zhouToast } = ZhouApp;
  zhouRenderHeader('list');
  zhouRenderFooter();
  zhouInitBackTop();

  const zhouId = Number(zhouQuery('id') || 0);
  if (!zhouId) {
    document.getElementById('zhouDetailMain').innerHTML = '<div class="zhou-empty">缺少问题 id</div>';
    return;
  }

  const zhouRes = await zhouRequest('/api/questions/detail?id=' + zhouId);
  if (zhouRes.code !== 0) {
    document.getElementById('zhouDetailMain').innerHTML = `<div class="zhou-empty">${zhouEscape(zhouRes.message)}</div>`;
    return;
  }

  const zhouItem = zhouRes.data;
  document.title = zhouItem.title + ' - 知乎模仿站';

  const zhouFavKey = 'zhou_favorites';
  let zhouFavs = [];
  try { zhouFavs = JSON.parse(localStorage.getItem(zhouFavKey) || '[]'); } catch (e) { zhouFavs = []; }
  const zhouFavOn = zhouFavs.includes(zhouId);

  document.getElementById('zhouDetailMain').innerHTML = `
    <div class="zhou-meta" style="margin-bottom:10px;">
      <span class="zhou-tag">${zhouEscape(zhouItem.topic_name || '')}</span>
      <span>${zhouItem.view_count} 浏览</span>
      <span>${zhouItem.like_count} 赞同</span>
      <span>${zhouItem.answer_count} 回答</span>
    </div>
    <h1 class="zhou-detail-title">${zhouEscape(zhouItem.title)}</h1>
    <div class="zhou-answer-author">
      <img src="/${zhouEscape(zhouItem.author_avatar || 'images/avatar-default.svg')}" alt="">
      <div>
        <strong>${zhouEscape(zhouItem.author_name || '')}</strong>
        <div style="color:#8590a6;font-size:12px;">${zhouEscape(zhouItem.author_bio || '')}</div>
      </div>
    </div>
    <div class="zhou-detail-content">${zhouEscape(zhouItem.content)}</div>
    <div style="display:flex;gap:10px;margin-bottom:8px;">
      <button class="zhou-btn zhou-btn-primary" id="zhouFavBtn" type="button">${zhouFavOn ? '已收藏' : '收藏问题'}</button>
      <a class="zhou-btn zhou-btn-ghost" href="/ai.html?q=${encodeURIComponent(zhouItem.title)}">用 AI 辅助回答</a>
    </div>
    <h2 class="zhou-section-title" style="margin-top:18px;">全部回答</h2>
    <div id="zhouAnswerList">
      ${(zhouItem.answers || []).map((a) => `
        <article class="zhou-answer">
          <div class="zhou-answer-author">
            <img src="/${zhouEscape(a.author_avatar || 'images/avatar-default.svg')}" alt="">
            <div>
              <strong>${zhouEscape(a.author_name || '用户')}</strong>
              <div style="color:#8590a6;font-size:12px;">${a.like_count} 赞同 · ${zhouEscape(a.created_at || '')}</div>
            </div>
          </div>
          <div>${zhouEscape(a.content)}</div>
        </article>
      `).join('') || '<div class="zhou-empty">暂无回答</div>'}
    </div>
  `;

  document.getElementById('zhouFavBtn').addEventListener('click', () => {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(zhouFavKey) || '[]'); } catch (e) { list = []; }
    if (list.includes(zhouId)) {
      list = list.filter((x) => x !== zhouId);
      zhouToast('已取消收藏');
      document.getElementById('zhouFavBtn').textContent = '收藏问题';
    } else {
      list.unshift(zhouId);
      zhouToast('已收藏到本地');
      document.getElementById('zhouFavBtn').textContent = '已收藏';
    }
    localStorage.setItem(zhouFavKey, JSON.stringify(list.slice(0, 50)));
  });

  document.getElementById('zhouRelated').innerHTML = (zhouItem.related || []).map((r) => `
    <a class="zhou-topic-item" href="/detail.html?id=${r.id}">
      <div>
        <h4>${zhouEscape(r.title)}</h4>
        <p>${r.answer_count} 回答 · ${r.like_count} 赞同</p>
      </div>
    </a>
  `).join('') || '<div class="zhou-empty">暂无相关问题</div>';
})();
