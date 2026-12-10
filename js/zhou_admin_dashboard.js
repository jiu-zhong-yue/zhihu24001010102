/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(async function () {
  const { zhouRequest, zhouRequireAdmin, zhouGetUser } = ZhouApp;
  if (!zhouRequireAdmin()) return;
  const user = zhouGetUser();
  document.getElementById('zhouAdminRoot').innerHTML = `
    ${ZhouAdmin.zhouAdminNav('dash')}
    <main class="zhou-admin-main">
      <h1 style="margin-bottom:14px;">仪表盘 <span style="font-size:14px;color:#8590a6;">你好，${user.nickname}</span></h1>
      <div class="zhou-stat-cards" id="zhouStatCards"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="zhou-card zhou-panel"><div id="zhouChartTopic" style="height:320px;"></div></div>
        <div class="zhou-card zhou-panel"><div id="zhouChartHot" style="height:320px;"></div></div>
      </div>
    </main>
  `;

  const zhouRes = await zhouRequest('/api/admin/stat/overview');
  const data = zhouRes.data;
  document.getElementById('zhouStatCards').innerHTML = `
    <div class="zhou-stat-card"><div>用户数</div><strong>${data.cards.users}</strong></div>
    <div class="zhou-stat-card"><div>问题数</div><strong>${data.cards.questions}</strong></div>
    <div class="zhou-stat-card"><div>话题数</div><strong>${data.cards.topics}</strong></div>
    <div class="zhou-stat-card"><div>回答数</div><strong>${data.cards.answers}</strong></div>
  `;

  const chart1 = echarts.init(document.getElementById('zhouChartTopic'));
  chart1.setOption({
    title: { text: '各话题问题数量', left: 'center' },
    tooltip: {},
    xAxis: { type: 'category', data: data.topicStat.map((x) => x.name) },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: data.topicStat.map((x) => x.value), itemStyle: { color: '#056DE8' } }]
  });

  const chart2 = echarts.init(document.getElementById('zhouChartHot'));
  chart2.setOption({
    title: { text: '热门问题浏览量', left: 'center' },
    tooltip: {},
    series: [{
      type: 'pie',
      radius: ['35%', '65%'],
      data: data.hotStat.map((x) => ({ name: x.name.slice(0, 10) + '...', value: x.value }))
    }]
  });
})();
