/**
 * 姓名：周泆杞
 * 学号：24001010102
 * 时间：2026-12-03
 * 说明：轮播、Tab、Canvas 粒子等效果
 */
(function () {
  function zhouInitBanner(rootSelector) {
    const zhouRoot = document.querySelector(rootSelector);
    if (!zhouRoot) return;
    const zhouTrack = zhouRoot.querySelector('.zhou-banner-track');
    const zhouDots = zhouRoot.querySelector('.zhou-banner-dots');
    const zhouItems = zhouRoot.querySelectorAll('.zhou-banner-item');
    if (!zhouTrack || zhouItems.length === 0) return;

    let zhouIndex = 0;
    let zhouTimer = null;

    function zhouRenderDots() {
      zhouDots.innerHTML = '';
      zhouItems.forEach((_, i) => {
        const zhouSpan = document.createElement('span');
        if (i === zhouIndex) zhouSpan.classList.add('is-active');
        zhouSpan.addEventListener('click', () => {
          zhouIndex = i;
          zhouUpdate();
          zhouRestart();
        });
        zhouDots.appendChild(zhouSpan);
      });
    }

    function zhouUpdate() {
      zhouTrack.style.transform = `translateX(-${zhouIndex * 100}%)`;
      zhouRenderDots();
    }

    function zhouNext() {
      zhouIndex = (zhouIndex + 1) % zhouItems.length;
      zhouUpdate();
    }

    function zhouRestart() {
      clearInterval(zhouTimer);
      zhouTimer = setInterval(zhouNext, 3500);
    }

    zhouUpdate();
    zhouRestart();
  }

  function zhouInitTabs(rootSelector) {
    const zhouRoot = document.querySelector(rootSelector);
    if (!zhouRoot) return;
    const zhouTabs = zhouRoot.querySelectorAll('.zhou-tab');
    const zhouPanels = zhouRoot.querySelectorAll('.zhou-tab-panel');
    zhouTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const zhouName = tab.dataset.tab;
        zhouTabs.forEach((t) => t.classList.remove('is-active'));
        zhouPanels.forEach((p) => p.classList.remove('is-active'));
        tab.classList.add('is-active');
        const zhouPanel = zhouRoot.querySelector(`.zhou-tab-panel[data-panel="${zhouName}"]`);
        if (zhouPanel) zhouPanel.classList.add('is-active');
      });
    });
  }

  function zhouInitParticles(canvasId) {
    const zhouCanvas = document.getElementById(canvasId);
    if (!zhouCanvas) return;
    const zhouCtx = zhouCanvas.getContext('2d');
    let zhouWidth = 0;
    let zhouHeight = 0;
    const zhouDots = [];

    function zhouResize() {
      const zhouParent = zhouCanvas.parentElement;
      zhouWidth = zhouParent.clientWidth;
      zhouHeight = zhouParent.clientHeight;
      zhouCanvas.width = zhouWidth;
      zhouCanvas.height = zhouHeight;
    }

    function zhouCreate() {
      zhouDots.length = 0;
      const zhouCount = Math.max(28, Math.floor(zhouWidth / 28));
      for (let i = 0; i < zhouCount; i += 1) {
        zhouDots.push({
          x: Math.random() * zhouWidth,
          y: Math.random() * zhouHeight,
          r: 1 + Math.random() * 2.2,
          vx: -0.4 + Math.random() * 0.8,
          vy: -0.4 + Math.random() * 0.8
        });
      }
    }

    function zhouDraw() {
      zhouCtx.clearRect(0, 0, zhouWidth, zhouHeight);
      zhouDots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > zhouWidth) d.vx *= -1;
        if (d.y < 0 || d.y > zhouHeight) d.vy *= -1;
        zhouCtx.beginPath();
        zhouCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        zhouCtx.fillStyle = 'rgba(5,109,232,0.35)';
        zhouCtx.fill();
      });
      for (let i = 0; i < zhouDots.length; i += 1) {
        for (let j = i + 1; j < zhouDots.length; j += 1) {
          const a = zhouDots[i];
          const b = zhouDots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            zhouCtx.strokeStyle = `rgba(5,109,232,${(1 - dist / 110) * 0.25})`;
            zhouCtx.beginPath();
            zhouCtx.moveTo(a.x, a.y);
            zhouCtx.lineTo(b.x, b.y);
            zhouCtx.stroke();
          }
        }
      }
      requestAnimationFrame(zhouDraw);
    }

    zhouResize();
    zhouCreate();
    zhouDraw();
    window.addEventListener('resize', () => {
      zhouResize();
      zhouCreate();
    });
  }

  window.ZhouEffects = {
    zhouInitBanner,
    zhouInitTabs,
    zhouInitParticles
  };
})();
