(function () {
  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  let current = 0;

  const counterEl = document.getElementById('deckCounter');
  const progressFill = document.getElementById('deckProgressFill');
  const btnPrev = document.getElementById('deckPrev');
  const btnNext = document.getElementById('deckNext');
  const menuList = document.getElementById('deckMenuList');
  const menuPanel = document.getElementById('deckMenuPanel');
  const menuBackdrop = document.getElementById('deckMenuBackdrop');

  function buildMenu() {
    let lastChapter = null;
    slides.forEach((s, i) => {
      const chapter = s.dataset.chapter;
      if (chapter && chapter !== lastChapter) {
        const li = document.createElement('li');
        li.className = 'chapter';
        li.textContent = chapter;
        menuList.appendChild(li);
        lastChapter = chapter;
      }
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span>${s.dataset.title || 'Slide'}`;
      btn.addEventListener('click', () => { goTo(i); closeMenu(); });
      btn.dataset.idx = i;
      li.appendChild(btn);
      menuList.appendChild(li);
    });
  }

  function openMenu() { menuPanel.classList.add('show'); menuBackdrop.classList.add('show'); }
  function closeMenu() { menuPanel.classList.remove('show'); menuBackdrop.classList.remove('show'); }
  document.getElementById('deckMenuBtn').addEventListener('click', openMenu);
  document.getElementById('deckPrintBtn').addEventListener('click', () => window.print());
  document.getElementById('deckMenuClose').addEventListener('click', closeMenu);
  menuBackdrop.addEventListener('click', closeMenu);

  // populate per-slide footer page numbers once
  slides.forEach((s, i) => {
    const pageEl = s.querySelector('.sl-page');
    if (pageEl) pageEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  });

  function render() {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
    counterEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    progressFill.style.width = `${((current + 1) / total) * 100}%`;
    btnPrev.disabled = current === 0;
    btnNext.disabled = current === total - 1;
    menuList.querySelectorAll('button').forEach(b => b.classList.toggle('active', Number(b.dataset.idx) === current));
    history.replaceState(null, '', '#s' + (current + 1));
  }

  function goTo(i) {
    if (i < 0 || i >= total) return;
    current = i;
    render();
  }
  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  btnNext.addEventListener('click', next);
  btnPrev.addEventListener('click', prev);

  document.addEventListener('keydown', (e) => {
    if (menuPanel.classList.contains('show')) {
      if (e.key === 'Escape') closeMenu();
      return;
    }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(total - 1); }
  });

  // swipe support
  let touchX = null;
  stage.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }
    touchX = null;
  }, { passive: true });

  // scale-to-fit
  const wrap = document.getElementById('deckStageWrap');
  function fit() {
    const pad = 24;
    const sw = (window.innerWidth - pad) / 1280;
    const sh = (window.innerHeight - pad) / 720;
    const scale = Math.min(sw, sh, 1.6);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  // deep link on load
  const hash = location.hash.match(/^#s(\d+)$/);
  if (hash) {
    const n = parseInt(hash[1], 10) - 1;
    if (n >= 0 && n < total) current = n;
  }

  // module tabs (for totem/tablet modality slides)
  document.querySelectorAll('.modal-tabs').forEach(group => {
    const tabs = group.querySelectorAll('.modal-tab');
    const container = group.parentElement;
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        container.querySelectorAll('.modal-panel').forEach(p => p.classList.remove('active'));
        const panel = container.querySelector('#' + tab.dataset.tab);
        if (panel) panel.classList.add('active');
      });
    });
  });

  buildMenu();
  render();
})();
