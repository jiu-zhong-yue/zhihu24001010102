/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 */
(function () {
  const { zhouRequest, zhouRenderHeader, zhouRenderFooter, zhouRequireLogin, zhouToast, zhouQuery } = ZhouApp;
  if (!zhouRequireLogin()) return;
  zhouRenderHeader('ai');
  zhouRenderFooter();

  const zhouQ = zhouQuery('q');
  if (zhouQ) {
    document.getElementById('zhouAiQuestion').value = zhouQ;
  }

  document.getElementById('zhouAiBtn').addEventListener('click', async () => {
    const question = document.getElementById('zhouAiQuestion').value.trim();
    const mode = document.getElementById('zhouAiMode').value;
    if (question.length < 4) {
      zhouToast('请输入更完整的问题');
      return;
    }
    document.getElementById('zhouAiResult').textContent = '正在请求 DeepSeek...';
    document.getElementById('zhouAiBtn').disabled = true;
    try {
      const zhouRes = await zhouRequest('/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({ question, mode })
      });
      if (zhouRes.code !== 0) {
        document.getElementById('zhouAiResult').textContent = zhouRes.message || '调用失败';
        zhouToast(zhouRes.message || '调用失败');
      } else {
        document.getElementById('zhouAiResult').textContent = zhouRes.data.text;
        document.getElementById('zhouAiMeta').textContent = `模型：${zhouRes.data.model} · 模式：${zhouRes.data.mode}`;
      }
    } catch (err) {
      document.getElementById('zhouAiResult').textContent = err.message;
    } finally {
      document.getElementById('zhouAiBtn').disabled = false;
    }
  });
})();
