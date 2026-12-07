document.addEventListener('DOMContentLoaded', () => {

  /* ---------- TOC panel ---------- */
  const toc = document.getElementById('tocPanel');
  const backdrop = document.getElementById('tocBackdrop');
  const btnToc = document.getElementById('btnToc');
  const tocClose = document.getElementById('tocClose');

  function openToc(){ toc.classList.add('open'); backdrop.classList.add('show'); }
  function closeToc(){ toc.classList.remove('open'); backdrop.classList.remove('show'); }

  btnToc.addEventListener('click', openToc);
  tocClose.addEventListener('click', closeToc);
  backdrop.addEventListener('click', closeToc);
  document.querySelectorAll('.toc-list a').forEach(a => a.addEventListener('click', closeToc));

  /* ---------- Active section highlight in TOC ---------- */
  const sections = document.querySelectorAll('section[id]');
  const tocLinks = document.querySelectorAll('.toc-list a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        tocLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  const rio = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  reveals.forEach(r => rio.observe(r));

  /* ---------- Modal tabs (Self Tablet / Self Totem) ---------- */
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

  /* ---------- ERP dashboard nav ---------- */
  const erpButtons = document.querySelectorAll('.erp-nav button');
  erpButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      erpButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.erp-panel').forEach(p => p.classList.remove('active'));
      const panel = document.getElementById(btn.dataset.panel);
      if (panel) panel.classList.add('active');
    });
  });

  /* ---------- Back to top ---------- */
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('show', window.scrollY > 700);
  });
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Simulador de proposta ---------- */
  const form = document.getElementById('proposalForm');
  const summary = document.getElementById('proposalSummary');

  const fmt = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = document.getElementById('pfNome').value || 'Estabelecimento não informado';
    const unidades = Math.max(1, parseInt(document.getElementById('pfUnidades').value || '1', 10));
    const tablets = Math.max(0, parseInt(document.getElementById('pfTablets').value || '0', 10));
    const totens = Math.max(0, parseInt(document.getElementById('pfTotens').value || '0', 10));
    const maquininhas = Math.max(0, parseInt(document.getElementById('pfMaquininhas').value || '0', 10));
    const pdv = Math.max(0, parseInt(document.getElementById('pfPdv').value || '0', 10));

    const planoSelect = document.getElementById('pfPlano');
    const opt = planoSelect.options[planoSelect.selectedIndex];
    const planoNome = opt.textContent;
    const implBase = parseFloat(opt.dataset.impl);
    const mensBase = parseFloat(opt.dataset.mens);

    // custos de equipamentos (preço de software por equipamento próprio/compatível, conforme tabela)
    const tabletMensal = tablets * 149.90;
    const totemMensal = totens * 299.90;
    const maquininhaMensal = maquininhas * 70.00;
    const pdvAdicionalMensal = Math.max(0, pdv - 1) * 99.90;

    const implTotal = (implBase * unidades);
    const mensTotal = (mensBase * unidades) + tabletMensal + totemMensal + maquininhaMensal + pdvAdicionalMensal;

    document.getElementById('psNome').textContent = nome;
    document.getElementById('psPlano').textContent = planoNome + (unidades > 1 ? ` · ${unidades} unidades` : '');
    document.getElementById('psEquip').textContent =
      `${tablets} tablet(s) · ${totens} totem(ns) · ${maquininhas} maquininha(s)`;
    document.getElementById('psImpl').textContent = fmt(implTotal);
    document.getElementById('psMens').textContent = fmt(mensTotal) + ' /mês';
    document.getElementById('psTotal').textContent = fmt(implTotal + mensTotal);

    summary.classList.add('show');
    summary.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

});
