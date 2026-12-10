/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRenderHeader, zhouRenderFooter, zhouInitBackTop, zhouQuery, zhouSaveHistory, zhouRenderPager } = ZhouApp;
  zhouRenderHeader('home');
  zhouRenderFooter();
  zhouInitBackTop();

  let zhouPage = 1;
  const zhouSize = 8;
  let zhouKw = zhouQuery('kw') || '';
  document.getElementById('zhouSearchInput').value = zhouKw;

  async function zhouLoad() {
    if (!zhouKw) {
      document.getElementById('zhouSearchMeta').textContent = '请输入关键词';
      document.getElementById('zhouSearchResult').innerHTML = '';
      return;
    }
    zhouSaveHistory(zhouKw);
    const zhouRes = await zhouRequest(`/api/questions/search?kw=${encodeURIComponent(zhouKw)}&page=${zhouPage}&size=${zhouSize}`);
    document.getElementById('zhouSearchMeta').textContent = `关键词「${zhouKw}」共 ${zhouRes.data.total} 条结果`;
    const list = zhouRes.data.list || [];
    document.getElementById('zhouSearchResult').innerHTML = list.length ? list.map((item) => `
      <article class="zhou-feed-item">
        <a href="/detail.html?id=${item.id}">
          <h3 class="zhou-feed-title">${zhouEscape(item.title)}</h3>
          <p class="zhou-feed-summary">${zhouEscape(item.content)}</p>
        </a>
        <div class="zhou-meta">
          <span class="zhou-tag">${zhouEscape(item.topic_name || '')}</span>
          <span>${item.answer_count} 回答</span>
          <span>${item.like_count} 赞同</span>
        </div>
      </article>
    `).join('') : '<div class="zhou-empty">没有找到相关内容</div>';

    zhouRenderPager(document.getElementById('zhouSearchPager'), zhouPage, zhouRes.data.total, zhouSize, (p) => {
      zhouPage = p;
      zhouLoad();
    });
  }

  document.getElementById('zhouSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    zhouKw = document.getElementById('zhouSearchInput').value.trim();
    zhouPage = 1;
    history.replaceState(null, '', '/search.html?kw=' + encodeURIComponent(zhouKw));
    zhouLoad();
  });

  await zhouLoad();
})();
