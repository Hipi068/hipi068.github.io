// 화면 동작: 분류 탭, 검색, 밝기, 리스트창
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, small = () => innerWidth <= 900;
  const norm = s => s.normalize('NFC').toLowerCase().trim();
  const hits = q => new Set((window.POSTS || []).filter(p => norm(p.x).includes(q)).map(p => p.id));

  $$('.th').forEach(b => b.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
  });

  // 홈: 분류와 검색을 함께 적용한다. 고르는 중에는 큰 글과 묶음을 숨기고 카드만 보인다
  const q = $('#q');
  if (q) {
    let tab = '';
    const draw = () => {
      const w = norm(q.value), ok = hits(w), all = !tab && !w;
      $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === tab));
      $$('[data-all]').forEach(e => e.hidden = !all);
      let n = 0;
      $$('.card').forEach(c => {
        const show = all ? !c.hasAttribute('data-first') : (!tab || c.dataset.c === tab) && (!w || ok.has(c.dataset.id));
        c.hidden = !show; n += show;
      });
      $('#none').hidden = all || n > 0;
      $('#none').textContent = w ? `"${q.value.trim()}"에 맞는 글이 없습니다.` : '이 분류에는 아직 글이 없습니다.';
    };
    $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.c; draw(); } };
    q.oninput = draw; draw();
  }

  // 글 화면: 리스트창
  const q2 = $('#q2');
  if (q2) {
    q2.oninput = () => {
      const w = norm(q2.value), ok = hits(w); let n = 0;
      $$('#toc .grp').forEach(g => {
        let k = 0;
        g.querySelectorAll('.row').forEach(r => { const s = !w || ok.has(r.dataset.id); r.hidden = !s; k += s;
          const sub = r.nextElementSibling; if (sub && sub.className === 'sub') sub.hidden = !s; });
        g.hidden = !k; n += k;
      });
      $('#none').hidden = n > 0;
    };
    const mn = $('.mn'), state = () => mn.setAttribute('aria-expanded', small() ? body.classList.contains('open') : !body.classList.contains('shut'));
    const close = () => { body.classList.remove('open'); state(); };
    mn.onclick = () => { body.classList.toggle(small() ? 'open' : 'shut'); state(); };
    $('.cl').onclick = () => { if (small()) close(); else { body.classList.add('shut'); state(); } mn.focus(); };
    $('#dim').onclick = close; addEventListener('resize', state); state();
    addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { close(); mn.focus(); } });
    $$('.sub a').forEach(a => a.addEventListener('click', close));
    const on = $('.row.on'); if (on) $('#toc').scrollTop = Math.max(0, on.offsetTop - $('#toc').offsetTop - 80);
    $('.tp').onclick = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    $('.sr').onclick = async e => { const b = e.currentTarget;
      try { await navigator.clipboard.writeText(location.href.split('#')[0]); b.style.color = 'var(--ac)'; b.setAttribute('aria-label', '주소를 복사했습니다'); setTimeout(() => { b.style.color = ''; b.setAttribute('aria-label', '주소 복사'); }, 1500); } catch (_) {} };
  }
})();
