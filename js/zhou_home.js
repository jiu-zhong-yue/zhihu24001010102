/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouEscape, zhouRenderHeader, zhouRenderFooter, zhouInitBackTop } = ZhouApp;
  zhouRenderHeader('home');
  zhouRenderFooter();
  zhouInitBackTop();
  ZhouEffects.zhouInitTabs('#zhouHomeTabs');

  function zhouRenderFeed(list, mountId) {
    const zhouMount = document.getElementById(mountId);
    if (!list.length) {
      zhouMount.innerHTML = '<div class="zhou-empty">暂无内容</div>';
      return;
    }
    zhouMount.innerHTML = list.map((item) => `
      <article class="zhou-feed-item">
        <a href="/detail.html?id=${item.id}">
          <h3 class="zhou-feed-title">${zhouEscape(item.title)}</h3>
          <p class="zhou-feed-summary">${zhouEscape(item.content)}</p>
        </a>
        <div class="zhou-meta">
          <span class="zhou-tag">${zhouEscape(item.topic_name || '话题')}</span>
          <span>${zhouEscape(item.author_name || '匿名')}</span>
          <span>${item.answer_count || 0} 回答</span>
          <span>${item.like_count || 0} 赞同</span>
          <span>${item.view_count || 0} 浏览</span>
        </div>
      </article>
    `).join('');
  }

  const zhouBannerRes = await zhouRequest('/api/home/banners');
  const zhouTrack = document.getElementById('zhouBannerTrack');
  const zhouBanners = zhouBannerRes.data.list || [];
  zhouTrack.innerHTML = zhouBanners.map((item) => `
    <a class="zhou-banner-item" href="/detail.html?id=${item.id}">
      <img src="/${zhouEscape(item.cover)}" alt="">
      <div class="zhou-banner-caption">
        <h3>${zhouEscape(item.title)}</h3>
        <div style="opacity:.85;font-size:13px;margin-top:6px;">${item.like_count} 赞同 · ${item.answer_count} 回答</div>
      </div>
    </a>
  `).join('');
  ZhouEffects.zhouInitBanner('#zhouHomeBanner');

  const zhouListRes = await zhouRequest('/api/questions/list?page=1&size=8');
  zhouRenderFeed(zhouListRes.data.list || [], 'zhouFeedRecommend');

  const zhouHotRes = await zhouRequest('/api/questions/list?page=1&size=8&hot=1');
  zhouRenderFeed(zhouHotRes.data.list || [], 'zhouFeedHot');

  const zhouTopicRes = await zhouRequest('/api/topics/list');
  document.getElementById('zhouSideTopics').innerHTML = (zhouTopicRes.data.list || []).slice(0, 5).map((t) => `
    <a class="zhou-topic-item" href="/list.html?topic_id=${t.id}">
      <img src="/${zhouEscape(t.cover)}" alt="">
      <div>
        <h4>${zhouEscape(t.name)}</h4>
        <p>${t.follow_count} 关注 · ${t.question_count} 问题</p>
      </div>
    </a>
  `).join('');
})();
